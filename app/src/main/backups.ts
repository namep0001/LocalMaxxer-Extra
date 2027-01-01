import * as crypto from 'node:crypto';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { createReadStream } from 'node:fs';

export interface BackupFile {
  path: string;
  size: number;
  sha256: string;
}

export interface BackupManifest {
  schemaVersion: 1;
  id: string;
  createdAt: string;
  appVersion: string;
  totalBytes: number;
  files: BackupFile[];
  containsEncryptedVault: boolean;
}

export interface BackupPreview {
  id: string;
  createdAt: string;
  appVersion: string;
  currentAppVersion: string;
  totalBytes: number;
  fileCount: number;
  containsEncryptedVault: boolean;
  files: string[];
  rendererPreferenceCount: number;
  compatible: boolean;
  warnings: string[];
}

export interface BackupSummary {
  id: string;
  createdAt: string;
  totalBytes: number;
  fileCount: number;
  containsEncryptedVault: boolean;
  verified?: boolean;
  error?: string;
  retentionWarning?: string;
}

const MAX_BACKUP_BYTES = 512_000_000;
const MAX_BACKUP_COUNT = 3;
const MAX_BACKUP_TOTAL_BYTES = 1_536_000_000;
const ID_PATTERN = /^backup-\d{8}T\d{6}Z-[a-f0-9]{8}$/;
const ROOT_FILES = ['settings.json', 'chats.json', 'chats.json.bak', 'vault.bin', 'lock.json', 'drafters.json', 'catalog.json'];
const ROOT_DIRS = ['attachments', 'skills'];

function hashFile(file: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const hash = crypto.createHash('sha256');
    const stream = createReadStream(file);
    stream.on('data', (chunk) => hash.update(chunk));
    stream.on('error', reject);
    stream.on('end', () => resolve(hash.digest('hex')));
  });
}

function safeRelative(value: string): boolean {
  const normalized = value.replace(/\\/g, '/');
  return !!normalized && !normalized.startsWith('/') && !normalized.split('/').some((part) => part === '..' || part === '');
}

function validateSnapshot(value: unknown): Record<string, string> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  const out: Record<string, string> = {};
  let total = 0;
  for (const [key, item] of Object.entries(value as Record<string, unknown>).slice(0, 10_000)) {
    if (!key.startsWith('lmx.') || typeof item !== 'string' || key.length > 200) continue;
    total += Buffer.byteLength(key, 'utf8') + Buffer.byteLength(item, 'utf8');
    if (total > 20_000_000) throw new Error('Renderer settings snapshot exceeds 20 MB.');
    out[key] = item;
  }
  return out;
}

export class BackupManager {
  constructor(private userData: () => string, private appVersion: () => string) {}

  private root(): string {
    return path.join(this.userData(), 'backups');
  }

  async create(rendererSnapshot?: unknown, preserveBackupId?: string): Promise<BackupSummary> {
    const root = this.root();
    await fs.promises.mkdir(root, { recursive: true });
    const now = new Date();
    const stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
    const id = 'backup-' + stamp + '-' + crypto.randomBytes(4).toString('hex');
    const temporary = path.join(root, '.' + id + '.tmp');
    const target = path.join(root, id);
    await fs.promises.mkdir(temporary, { recursive: true });
    const files: BackupFile[] = [];
    let totalBytes = 0;
    try {
      for (const name of ROOT_FILES) {
        const source = path.join(this.userData(), name);
        if (fs.existsSync(source)) totalBytes = await this.copyFile(source, name, temporary, files, totalBytes);
      }
      for (const name of ROOT_DIRS) {
        const source = path.join(this.userData(), name);
        if (fs.existsSync(source)) totalBytes = await this.copyTree(source, name, temporary, files, totalBytes);
      }
      const snapshot = validateSnapshot(rendererSnapshot);
      if (Object.keys(snapshot).length) {
        const file = path.join(temporary, 'renderer-localstorage.json');
        const data = Buffer.from(JSON.stringify(snapshot), 'utf8');
        if (totalBytes + data.length > MAX_BACKUP_BYTES) throw new Error('Backup would exceed the 512 MB per-snapshot limit.');
        await fs.promises.writeFile(file, data, { flag: 'wx' });
        files.push({ path: 'renderer-localstorage.json', size: data.length, sha256: crypto.createHash('sha256').update(data).digest('hex') });
        totalBytes += data.length;
      }
      if (totalBytes > MAX_BACKUP_BYTES) throw new Error('Backup would exceed the 512 MB per-snapshot limit.');
      const manifest: BackupManifest = {
        schemaVersion: 1,
        id,
        createdAt: now.toISOString(),
        appVersion: this.appVersion(),
        totalBytes,
        files,
        containsEncryptedVault: files.some((file) => file.path === 'vault.bin' && files.some((entry) => entry.path === 'lock.json')),
      };
      await fs.promises.writeFile(path.join(temporary, 'manifest.json'), JSON.stringify(manifest, null, 2), { flag: 'wx' });
      await fs.promises.rename(temporary, target);
      let retentionWarning: string | undefined;
      try {
        await this.applyRetention(preserveBackupId);
      } catch {
        retentionWarning = 'Backup created, but older backup retention could not be completed.';
      }
      return { id, createdAt: manifest.createdAt, totalBytes, fileCount: files.length, containsEncryptedVault: manifest.containsEncryptedVault, verified: true, ...(retentionWarning ? { retentionWarning } : {}) };
    } catch (error) {
      await fs.promises.rm(temporary, { recursive: true, force: true });
      throw error;
    }
  }

  list(): BackupSummary[] {
    const root = this.root();
    try {
      return fs.readdirSync(root, { withFileTypes: true })
        .filter((entry) => entry.isDirectory() && ID_PATTERN.test(entry.name))
        .map((entry) => {
          const manifest = this.readManifest(entry.name);
          return manifest ? {
            id: manifest.id,
            createdAt: manifest.createdAt,
            totalBytes: manifest.totalBytes,
            fileCount: manifest.files.length,
            containsEncryptedVault: manifest.containsEncryptedVault,
          } : null;
        })
        .filter((item): item is BackupSummary => item !== null)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id));
    } catch {
      return [];
    }
  }

  async verify(id: string): Promise<BackupSummary> {
    if (!ID_PATTERN.test(id)) throw new Error('Invalid backup identifier.');
    const manifest = this.readManifest(id);
    if (!manifest) throw new Error('Backup manifest is missing or invalid.');
    const directory = path.join(this.root(), id);
    let totalBytes = 0;
    const seen = new Set<string>();
    for (const file of manifest.files) {
      const relative = file.path.replace(/\\/g, '/');
      if (!safeRelative(relative) || seen.has(relative) || !Number.isSafeInteger(file.size) || file.size < 0 || !/^[a-f0-9]{64}$/i.test(file.sha256)) {
        throw new Error('Backup contains invalid file metadata or an unsafe path.');
      }
      seen.add(relative);
      const parts = relative.split('/');
      let current = directory;
      let stat: fs.Stats | undefined;
      for (let index = 0; index < parts.length; index++) {
        current = path.join(current, parts[index]);
        stat = await fs.promises.lstat(current);
        if (stat.isSymbolicLink()) throw new Error('Backup integrity check failed for ' + relative + '.');
        if (index < parts.length - 1 && !stat.isDirectory()) throw new Error('Backup integrity check failed for ' + relative + '.');
      }
      if (!stat?.isFile() || stat.size !== file.size || await hashFile(current) !== file.sha256) throw new Error('Backup integrity check failed for ' + relative + '.');
      totalBytes += stat.size;
    }
    if (totalBytes !== manifest.totalBytes || totalBytes > MAX_BACKUP_BYTES) throw new Error('Backup manifest size does not match its contents.');
    return { id, createdAt: manifest.createdAt, totalBytes, fileCount: manifest.files.length, containsEncryptedVault: manifest.containsEncryptedVault, verified: true };
  }

  async preview(id: string): Promise<BackupPreview> {
    const verified = await this.verify(id);
    const manifest = this.readManifest(id);
    if (!manifest) throw new Error('Backup manifest is missing or invalid.');

    const allowedRootFiles = new Set(ROOT_FILES);
    const seen = new Set<string>();
    const files: string[] = [];
    for (const entry of manifest.files) {
      const relative = entry.path.replace(/\\/g, '/');
      if (!safeRelative(relative) || seen.has(relative)) throw new Error('Backup contains an unsafe or duplicate file path.');
      seen.add(relative);
      const allowed = allowedRootFiles.has(relative)
        || relative.startsWith('attachments/') && relative.length > 'attachments/'.length
        || relative.startsWith('skills/') && relative.length > 'skills/'.length
        || relative === 'renderer-localstorage.json';
      if (!allowed) throw new Error('Backup contains a file outside the recovery allowlist: ' + relative);
      files.push(relative);
    }

    const hasVault = seen.has('vault.bin');
    const hasLock = seen.has('lock.json');
    if (hasVault !== hasLock || manifest.containsEncryptedVault !== (hasVault && hasLock)) {
      throw new Error('Backup contains an incomplete or inconsistent encrypted-vault pair.');
    }

    let rendererPreferenceCount = 0;
    if (seen.has('renderer-localstorage.json')) {
      const file = path.join(this.root(), id, 'renderer-localstorage.json');
      let parsed: unknown;
      try {
        parsed = JSON.parse(await fs.promises.readFile(file, 'utf8'));
      } catch {
        throw new Error('Renderer preference snapshot is not valid JSON.');
      }
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('Renderer preference snapshot has an invalid structure.');
      const secureKeys = new Set(['chats', 'jobs', 'cycles', 'lastFolder', 'tasksCleared']);
      for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
        if (!key.startsWith('lmx.') || typeof value !== 'string' || secureKeys.has(key.slice(4))) {
          throw new Error('Renderer preference snapshot contains an unsupported setting.');
        }
        rendererPreferenceCount++;
      }
    }

    const warnings: string[] = [];
    if (manifest.appVersion !== this.appVersion()) warnings.push('Snapshot was created by a different app version; data-format compatibility requires review.');
    if (hasVault) warnings.push('Encrypted vault and lock files will be restored as a pair. The PIN and vault contents will match this snapshot.');
    else warnings.push('This snapshot has no encrypted vault. Restoring it would remove any current app lock and encrypted vault.');
    if (seen.has('renderer-localstorage.json')) warnings.push('Renderer preferences are included; a future restore must replace the current lmx.* preference set.');
    if (!seen.has('chats.json') && !seen.has('chats.json.bak')) warnings.push('No chat database or fallback copy is included.');
    return {
      id: verified.id,
      createdAt: verified.createdAt,
      appVersion: manifest.appVersion,
      currentAppVersion: this.appVersion(),
      totalBytes: verified.totalBytes,
      fileCount: verified.fileCount,
      containsEncryptedVault: verified.containsEncryptedVault,
      files: files.sort((a, b) => a.localeCompare(b)),
      rendererPreferenceCount,
      compatible: manifest.appVersion === this.appVersion(),
      warnings,
    };
  }

  private readManifest(id: string): BackupManifest | null {
    try {
      const directory = path.join(this.root(), id);
      const directoryStat = fs.lstatSync(directory);
      if (directoryStat.isSymbolicLink() || !directoryStat.isDirectory()) return null;
      const file = path.join(directory, 'manifest.json');
      const stat = fs.lstatSync(file);
      if (stat.isSymbolicLink() || !stat.isFile()) return null;
      const raw = JSON.parse(fs.readFileSync(file, 'utf8')) as BackupManifest;
      if (raw.schemaVersion !== 1 || raw.id !== id || !Array.isArray(raw.files) || raw.files.some((entry) => !entry || typeof entry.path !== 'string' || !Number.isFinite(entry.size) || typeof entry.sha256 !== 'string') || typeof raw.createdAt !== 'string' || !Number.isFinite(raw.totalBytes)) return null;
      return raw;
    } catch {
      return null;
    }
  }

  private async copyFile(source: string, relative: string, destination: string, files: BackupFile[], currentTotal: number): Promise<number> {
    const stat = await fs.promises.lstat(source);
    if (!stat.isFile() || stat.isSymbolicLink()) return currentTotal;
    if (currentTotal + stat.size > MAX_BACKUP_BYTES) throw new Error('Backup would exceed the 512 MB per-snapshot limit.');
    const target = path.join(destination, relative);
    await fs.promises.mkdir(path.dirname(target), { recursive: true });
    await fs.promises.copyFile(source, target, fs.constants.COPYFILE_EXCL);
    files.push({ path: relative.replace(/\\/g, '/'), size: stat.size, sha256: await hashFile(target) });
    return currentTotal + stat.size;
  }

  private async copyTree(source: string, relative: string, destination: string, files: BackupFile[], currentTotal: number): Promise<number> {
    const stat = await fs.promises.lstat(source);
    if (stat.isSymbolicLink() || !stat.isDirectory()) return currentTotal;
    const entries = await fs.promises.readdir(source, { withFileTypes: true });
    entries.sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      if (entry.isSymbolicLink()) continue;
      const from = path.join(source, entry.name);
      const rel = path.join(relative, entry.name);
      if (entry.isDirectory()) currentTotal = await this.copyTree(from, rel, destination, files, currentTotal);
      else if (entry.isFile()) {
        const sourceStat = await fs.promises.lstat(from);
        if (sourceStat.isSymbolicLink() || !sourceStat.isFile()) continue;
        const size = sourceStat.size;
        if (currentTotal + size > MAX_BACKUP_BYTES) throw new Error('Backup would exceed the 512 MB per-snapshot limit.');
        const to = path.join(destination, rel);
        await fs.promises.mkdir(path.dirname(to), { recursive: true });
        await fs.promises.copyFile(from, to, fs.constants.COPYFILE_EXCL);
        files.push({ path: rel.replace(/\\/g, '/'), size, sha256: await hashFile(to) });
        currentTotal += size;
      }
    }
    return currentTotal;
  }

  private async applyRetention(preserveBackupId?: string): Promise<void> {
    const backups = this.list();
    let total = backups.reduce((sum, item) => sum + item.totalBytes, 0);
    const removable = backups.filter((item) => item.id !== preserveBackupId);
    const keepCount = preserveBackupId ? MAX_BACKUP_COUNT - 1 : MAX_BACKUP_COUNT;
    for (const old of removable.slice(keepCount)) {
      await fs.promises.rm(path.join(this.root(), old.id), { recursive: true, force: true });
      total -= old.totalBytes;
    }
    for (const old of this.list().slice().reverse()) {
      if (total <= MAX_BACKUP_TOTAL_BYTES) break;
      if (old.id === preserveBackupId) continue;
      await fs.promises.rm(path.join(this.root(), old.id), { recursive: true, force: true });
      total -= old.totalBytes;
    }
  }
}
