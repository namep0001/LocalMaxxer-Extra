import * as fs from 'node:fs';
import * as path from 'node:path';
import { randomUUID } from 'node:crypto';

const ROOT_FILES = ['settings.json', 'chats.json', 'chats.json.bak', 'vault.bin', 'lock.json', 'drafters.json', 'catalog.json'];
const ROOT_DIRS = ['attachments', 'skills'];
const INTERNAL_FILES = ['restore-settings.json', 'purge-local-storage'];
const JOURNAL_FILES = ['.restore-transaction.a', '.restore-transaction.b'];

interface Entry {
  target: string;
  hadOriginal: boolean;
}

interface Journal {
  version: 1;
  sequence: number;
  state: 'applying' | 'committed';
  directory: string;
  entries: Entry[];
}

function remove(target: string): void {
  fs.rmSync(target, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 });
}

function writeJournal(root: string, journal: Journal): void {
  const file = path.join(root, JOURNAL_FILES[journal.sequence % 2]);
  const fd = fs.openSync(file, 'w', 0o600);
  try {
    fs.writeFileSync(fd, JSON.stringify(journal));
    fs.fsyncSync(fd);
  } finally {
    fs.closeSync(fd);
  }
}

function readJournals(root: string): Journal[] {
  const found: Journal[] = [];
  for (const name of JOURNAL_FILES) {
    try {
      const raw = JSON.parse(fs.readFileSync(path.join(root, name), 'utf8')) as Journal;
      if (raw.version !== 1 || !Number.isSafeInteger(raw.sequence) || raw.sequence < 0
        || (raw.state !== 'applying' && raw.state !== 'committed')
        || typeof raw.directory !== 'string' || !/^\.restore-[a-f0-9-]+$/.test(raw.directory)
        || !Array.isArray(raw.entries)
        || raw.entries.some((entry) => !entry || typeof entry.target !== 'string'
          || !(ROOT_FILES.includes(entry.target) || ROOT_DIRS.includes(entry.target) || INTERNAL_FILES.includes(entry.target))
          || typeof entry.hadOriginal !== 'boolean')) continue;
      found.push(raw);
    } catch {
    }
  }
  return found.sort((a, b) => b.sequence - a.sequence);
}

function clearJournal(root: string): void {
  for (const name of JOURNAL_FILES) fs.rmSync(path.join(root, name), { force: true });
}

function safeCopyFile(source: string, destination: string): void {
  const stat = fs.lstatSync(source);
  if (!stat.isFile() || stat.isSymbolicLink()) throw new Error('A backup file changed or became unsafe during restore staging.');
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.copyFileSync(source, destination, fs.constants.COPYFILE_EXCL);
}

function copySnapshotFile(snapshot: string, relative: string, destinationRoot: string): void {
  const parts = relative.split('/');
  let current = snapshot;
  for (let index = 0; index < parts.length; index++) {
    current = path.join(current, parts[index]);
    const stat = fs.lstatSync(current);
    if (stat.isSymbolicLink()) throw new Error('A symbolic link was found while staging the restore.');
    if (index < parts.length - 1 && !stat.isDirectory()) throw new Error('A backup path component is not a directory.');
    if (index === parts.length - 1 && !stat.isFile()) throw new Error('A backup entry is not a regular file.');
  }
  safeCopyFile(current, path.join(destinationRoot, ...parts));
}

function rollback(root: string, directory: string, entries: Entry[]): void {
  const oldRoot = path.join(root, directory, 'old');
  for (const entry of [...entries].reverse()) {
    const live = path.join(root, entry.target);
    const old = path.join(oldRoot, entry.target);
    if (fs.existsSync(old)) {
      remove(live);
      fs.mkdirSync(path.dirname(live), { recursive: true });
      fs.renameSync(old, live);
    } else if (!entry.hadOriginal) {
      remove(live);
    }
  }
}

export function recoverPendingRestore(userData: string): { recovered: boolean; committed: boolean } {
  const root = path.resolve(userData);
  const journal = readJournals(root)[0];
  if (!journal) {
    const hasJournal = JOURNAL_FILES.some((name) => fs.existsSync(path.join(root, name)));
    if (hasJournal) throw new Error('Restore recovery journal is unreadable. Application data was left untouched; manual recovery is required.');
    return { recovered: false, committed: false };
  }
  const transaction = path.join(root, journal.directory);
  if (journal.state === 'applying') rollback(root, journal.directory, journal.entries);
  remove(transaction);
  clearJournal(root);
  return { recovered: true, committed: journal.state === 'committed' };
}

export function applyRecoverySnapshot(userData: string, snapshotDirectory: string, files: string[]): void {
  const root = path.resolve(userData);
  const snapshot = path.resolve(snapshotDirectory);
  const seen = new Set<string>();
  for (const file of files) {
    const normalized = file.replace(/\\/g, '/');
    if (!normalized || normalized.startsWith('/') || normalized.split('/').some((part) => !part || part === '.' || part === '..')
      || seen.has(normalized)
      || !(ROOT_FILES.includes(normalized) || ROOT_DIRS.some((dir) => normalized.startsWith(dir + '/')) || normalized === 'renderer-localstorage.json')) {
      throw new Error('The restore file list contains an unsupported or unsafe path.');
    }
    seen.add(normalized);
  }

  const transactionName = '.restore-' + randomUUID();
  const transaction = path.join(root, transactionName);
  const stageRoot = path.join(transaction, 'stage');
  const oldRoot = path.join(transaction, 'old');
  fs.mkdirSync(stageRoot, { recursive: true });
  fs.mkdirSync(oldRoot, { recursive: true });

  try {
    for (const file of files) {
      if (file === 'renderer-localstorage.json') continue;
      copySnapshotFile(snapshot, file, stageRoot);
    }

    const preferenceFile = path.join(stageRoot, 'restore-settings.json');
    if (seen.has('renderer-localstorage.json')) {
      copySnapshotFile(snapshot, 'renderer-localstorage.json', stageRoot);
      fs.renameSync(path.join(stageRoot, 'renderer-localstorage.json'), preferenceFile);
    }
    else fs.writeFileSync(preferenceFile, '{}', { flag: 'wx' });
    fs.writeFileSync(path.join(stageRoot, 'purge-local-storage'), '1', { flag: 'wx' });

    const targets = [...ROOT_FILES, ...ROOT_DIRS, ...INTERNAL_FILES];
    const entries: Entry[] = targets.map((target) => ({ target, hadOriginal: fs.existsSync(path.join(root, target)) }));
    let journal: Journal = { version: 1, sequence: 0, state: 'applying', directory: transactionName, entries };
    writeJournal(root, journal);

    for (const entry of entries) {
      const live = path.join(root, entry.target);
      const staged = path.join(stageRoot, entry.target);
      const old = path.join(oldRoot, entry.target);
      if (fs.existsSync(live)) {
        fs.mkdirSync(path.dirname(old), { recursive: true });
        fs.renameSync(live, old);
      }
      if (fs.existsSync(staged)) {
        fs.mkdirSync(path.dirname(live), { recursive: true });
        fs.renameSync(staged, live);
      }
    }

    journal = { ...journal, sequence: 1, state: 'committed' };
    writeJournal(root, journal);
    remove(transaction);
    clearJournal(root);
  } catch (error) {
    try {
      const journal = readJournals(root)[0];
      if (journal?.directory === transactionName && journal.state === 'applying') rollback(root, transactionName, journal.entries);
      remove(transaction);
      clearJournal(root);
    } catch (rollbackError) {
      throw new Error('Restore failed and automatic rollback also failed. Recovery files were retained. ' + String(rollbackError));
    }
    throw error;
  }
}
