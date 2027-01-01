import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import { randomUUID } from 'node:crypto';

export type DiagnosticLevel = 'debug' | 'info' | 'warn' | 'error';

export interface DiagnosticEvent {
  timestamp: string;
  level: DiagnosticLevel;
  subsystem: string;
  event: string;
  correlationId?: string;
  durationMs?: number;
  result?: 'success' | 'failure' | 'cancelled';
  details?: Record<string, unknown>;
}

export interface DiagnosticStatus {
  enabled: boolean;
  directory: string;
  totalBytes: number;
  fileCount: number;
  oldestFile: string | null;
  newestFile: string | null;
  droppedEvents: number;
  maxBytes: number;
}

const MAX_TOTAL_BYTES = 20_000_000;
const MAX_FILE_BYTES = 4_000_000;
const MAX_EVENT_BYTES = 16_000;
const MAX_FILES = 5;
const SECRET_KEY = /(authorization|cookie|password|passwd|secret|token|api.?key|private.?key|credential|prompt|conversation|message.?content|document.?content|file.?content|transcript)/i;
const SECRET_VALUE = /(Bearer\s+)[A-Za-z0-9._~+/-]+=*|((?:api[_-]?key|access[_-]?token|refresh[_-]?token|password)\s*[:=]\s*)[^\s,;]+/gi;

function redactHome(value: string): string {
  const home = os.homedir();
  if (!home) return value;
  let output = value;
  let position = output.toLowerCase().indexOf(home.toLowerCase());
  while (position >= 0) {
    output = output.slice(0, position) + '[HOME]' + output.slice(position + home.length);
    position = output.toLowerCase().indexOf(home.toLowerCase(), position + 6);
  }
  return output;
}

function safeText(value: string, limit = 1200): string {
  return redactHome(value).replace(SECRET_VALUE, '$1[REDACTED]').replace(/[\r\n\t]+/g, ' ').slice(0, limit);
}

function sanitize(value: unknown, depth = 0): unknown {
  if (depth > 4) return '[DEPTH_LIMIT]';
  if (value === null || typeof value === 'boolean' || typeof value === 'number') return value;
  if (typeof value === 'string') return safeText(value);
  if (value instanceof Error) {
    return { name: safeText(value.name, 100), message: safeText(value.message), stack: safeText(value.stack ?? '', 3000) };
  }
  if (Array.isArray(value)) return value.slice(0, 30).map((item) => sanitize(item, depth + 1));
  if (typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [key, item] of Object.entries(value as Record<string, unknown>).slice(0, 40)) {
      if (SECRET_KEY.test(key)) out[key] = '[REDACTED]';
      else out[safeText(key, 80)] = sanitize(item, depth + 1);
    }
    return out;
  }
  return safeText(String(value));
}

export class Diagnostics {
  private directory = '';
  private enabled = false;
  private droppedEvents = 0;
  private sequence = 0;

  initialize(userDataDirectory: string, enabled = false): void {
    this.directory = path.join(userDataDirectory, 'diagnostics');
    this.enabled = enabled;
    try {
      fs.mkdirSync(this.directory, { recursive: true });
      if (!this.enabled) return;
      this.prune();
      this.record('info', 'diagnostics', 'session_started', {
        appVersion: process.env.npm_package_version ?? 'unknown',
        platform: process.platform,
        architecture: process.arch,
        processVersion: process.versions.electron ?? process.versions.node,
        mode: 'opt-in',
      });
    } catch {
      this.enabled = false;
    }
  }

  setEnabled(enabled: boolean): boolean {
    if (!this.directory) return false;
    try {
      fs.mkdirSync(this.directory, { recursive: true });
      this.enabled = enabled;
      if (enabled) this.record('info', 'diagnostics', 'capture_enabled');
      return true;
    } catch {
      return false;
    }
  }

  record(
    level: DiagnosticLevel,
    subsystem: string,
    event: string,
    details?: Record<string, unknown>,
    correlationId?: string,
    durationMs?: number,
    result?: 'success' | 'failure' | 'cancelled',
  ): void {
    if (!this.enabled || !this.directory) return;
    const item: DiagnosticEvent = {
      timestamp: new Date().toISOString(),
      level,
      subsystem: safeText(subsystem, 64),
      event: safeText(event, 120),
      ...(correlationId ? { correlationId: safeText(correlationId, 80) } : {}),
      ...(Number.isFinite(durationMs) ? { durationMs: Math.max(0, Number(durationMs)) } : {}),
      ...(result ? { result } : {}),
      ...(details ? { details: sanitize(details) as Record<string, unknown> } : {}),
    };
    let line = JSON.stringify(item);
    if (Buffer.byteLength(line, 'utf8') > MAX_EVENT_BYTES) {
      line = JSON.stringify({ ...item, details: { truncated: true, reason: 'event_size_limit' } });
      this.droppedEvents += 1;
    }
    try {
      fs.mkdirSync(this.directory, { recursive: true });
      const file = this.activeFile();
      const bytes = Buffer.byteLength(line + '\n', 'utf8');
      if (fs.existsSync(file) && fs.statSync(file).size + bytes > MAX_FILE_BYTES) this.rotate();
      if (this.totalBytes() + bytes > MAX_TOTAL_BYTES) this.prune(bytes);
      if (this.totalBytes() + bytes > MAX_TOTAL_BYTES) {
        this.droppedEvents += 1;
        return;
      }
      fs.appendFileSync(this.activeFile(), line + '\n', { encoding: 'utf8' });
      this.sequence += 1;
    } catch {
      this.droppedEvents += 1;
    }
  }

  exportTo(targetPath: string): boolean {
    if (!this.directory) return false;
    const temporary = `${targetPath}.tmp`;
    try {
      const files = this.files();
      const total = files.reduce((sum, file) => sum + safeStat(file), 0);
      if (total > MAX_TOTAL_BYTES) return false;
      const chunks = files.map((file) => fs.readFileSync(file));
      const bundle = Buffer.concat(chunks);
      if (bundle.length > MAX_TOTAL_BYTES) return false;
      fs.mkdirSync(path.dirname(targetPath), { recursive: true });
      fs.writeFileSync(temporary, bundle, { flag: 'w' });
      if (safeStat(temporary) !== bundle.length) {
        fs.rmSync(temporary, { force: true });
        return false;
      }
      fs.renameSync(temporary, targetPath);
      return true;
    } catch {
      try { fs.rmSync(temporary, { force: true }); } catch { /* best-effort cleanup */ }
      return false;
    }
  }

  status(): DiagnosticStatus {
    const files = this.files();
    const stats = files.map((file) => ({ file: path.basename(file), size: safeStat(file), mtime: safeMtime(file) }));
    return {
      enabled: this.enabled,
      directory: this.directory,
      totalBytes: stats.reduce((sum, item) => sum + item.size, 0),
      fileCount: stats.length,
      oldestFile: stats.length ? stats[0].file : null,
      newestFile: stats.length ? stats[stats.length - 1].file : null,
      droppedEvents: this.droppedEvents,
      maxBytes: MAX_TOTAL_BYTES,
    };
  }

  private activeFile(): string {
    return path.join(this.directory, 'events.jsonl');
  }

  private files(): string[] {
    try {
      return fs.readdirSync(this.directory)
        .filter((name) => /^events(?:\.\d+)?\.jsonl$/.test(name))
        .map((name) => path.join(this.directory, name))
        .sort((a, b) => {
          const rank = (file: string) => Number(/\.(\d+)\.jsonl$/.exec(file)?.[1] ?? 0);
          return rank(b) - rank(a);
        });
    } catch {
      return [];
    }
  }

  private totalBytes(): number {
    return this.files().reduce((sum, file) => sum + safeStat(file), 0);
  }

  private rotate(): void {
    for (let index = MAX_FILES - 1; index >= 1; index--) {
      const source = path.join(this.directory, index === 1 ? 'events.jsonl' : 'events.' + (index - 1) + '.jsonl');
      const target = path.join(this.directory, 'events.' + index + '.jsonl');
      if (fs.existsSync(target)) {
        this.droppedEvents += this.countEvents(target);
        fs.rmSync(target, { force: true });
      }
      if (fs.existsSync(source)) fs.renameSync(source, target);
    }
  }
  private countEvents(file: string): number {
    try {
      return fs.readFileSync(file, 'utf8').split('\n').filter(Boolean).length;
    } catch {
      return 0;
    }
  }

  private prune(incomingBytes = 0): void {
    let files = this.files();
    while (files.length >= MAX_FILES || this.totalBytes() + incomingBytes > MAX_TOTAL_BYTES) {
      const oldest = files.shift();
      if (!oldest) break;
      try {
        this.droppedEvents += this.countEvents(oldest);
        fs.rmSync(oldest, { force: true });
      } catch {
        break;
      }
    }
  }
}

function safeStat(file: string): number {
  try { return fs.statSync(file).size; } catch { return 0; }
}

function safeMtime(file: string): number {
  try { return fs.statSync(file).mtimeMs; } catch { return 0; }
}

export const diagnosticCorrelationId = (): string => randomUUID();
