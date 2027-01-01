const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const { BackupManager } = require('../dist/main/backups.js');

function fixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'localmaxxer-backups-'));
  const manager = new BackupManager(() => root, () => '0.4.0-extra');
  return { root, manager, cleanup: () => fs.rmSync(root, { recursive: true, force: true }) };
}

test('creates a versioned snapshot with encrypted vault pair and renderer settings', async () => {
  const f = fixture();
  try {
    fs.writeFileSync(path.join(f.root, 'settings.json'), '{"maxSpeed":true}');
    fs.writeFileSync(path.join(f.root, 'chats.json'), '{"chats":[]}');
    fs.writeFileSync(path.join(f.root, 'vault.bin'), 'encrypted-vault-bytes');
    fs.writeFileSync(path.join(f.root, 'lock.json'), '{"v":1}');
    fs.mkdirSync(path.join(f.root, 'attachments'), { recursive: true });
    fs.writeFileSync(path.join(f.root, 'attachments', 'a.bin'), 'attachment-data');
    fs.mkdirSync(path.join(f.root, 'skills'), { recursive: true });
    fs.writeFileSync(path.join(f.root, 'skills', 'skill.md'), '# Skill');
    fs.mkdirSync(path.join(f.root, 'models'), { recursive: true });
    fs.writeFileSync(path.join(f.root, 'models', 'large.gguf'), 'model-data');
    fs.mkdirSync(path.join(f.root, 'diagnostics'), { recursive: true });
    fs.writeFileSync(path.join(f.root, 'diagnostics', 'events.jsonl'), '{"event":"private-debug"}');

    const result = await f.manager.create({ 'lmx.theme': 'dark', 'lmx.scale': '1.0', ignored: 'no' });
    assert.equal(result.verified, true);
    assert.equal(result.containsEncryptedVault, true);
    const backupDir = path.join(f.root, 'backups', result.id);
    const manifest = JSON.parse(fs.readFileSync(path.join(backupDir, 'manifest.json'), 'utf8'));
    const names = manifest.files.map((file) => file.path);
    assert.ok(names.includes('settings.json'));
    assert.ok(names.includes('chats.json'));
    assert.ok(names.includes('vault.bin'));
    assert.ok(names.includes('lock.json'));
    assert.ok(names.includes('attachments/a.bin'));
    assert.ok(names.includes('skills/skill.md'));
    assert.ok(names.includes('renderer-localstorage.json'));
    assert.equal(names.some((name) => name.startsWith('models/')), false);
    assert.equal(names.some((name) => name.startsWith('diagnostics/')), false);
    assert.equal(fs.readFileSync(path.join(backupDir, 'vault.bin'), 'utf8'), 'encrypted-vault-bytes');
    const snapshot = JSON.parse(fs.readFileSync(path.join(backupDir, 'renderer-localstorage.json'), 'utf8'));
    assert.deepEqual(snapshot, { 'lmx.theme': 'dark', 'lmx.scale': '1.0' });
    assert.equal((await f.manager.verify(result.id)).verified, true);
  } finally {
    f.cleanup();
  }
});

test('integrity verification detects modified backup content', async () => {
  const f = fixture();
  try {
    fs.writeFileSync(path.join(f.root, 'settings.json'), '{"setting":1}');
    const backup = await f.manager.create();
    fs.writeFileSync(path.join(f.root, 'backups', backup.id, 'settings.json'), '{"setting":2}');
    await assert.rejects(() => f.manager.verify(backup.id), /integrity check failed/);
  } finally {
    f.cleanup();
  }
});

test('retains at most three snapshots and skips symbolic links', async () => {
  const f = fixture();
  try {
    fs.writeFileSync(path.join(f.root, 'settings.json'), '{"setting":1}');
    fs.mkdirSync(path.join(f.root, 'attachments'), { recursive: true });
    const external = path.join(f.root, 'outside.bin');
    fs.writeFileSync(external, 'must-not-follow');
    try { fs.symlinkSync(external, path.join(f.root, 'attachments', 'linked.bin')); } catch { /* platform may prohibit symlink creation */ }
    for (let i = 0; i < 4; i++) await f.manager.create({ 'lmx.counter': String(i) });
    const backups = f.manager.list();
    assert.equal(backups.length, 3);
    for (const backup of backups) {
      const manifest = JSON.parse(fs.readFileSync(path.join(f.root, 'backups', backup.id, 'manifest.json'), 'utf8'));
      assert.equal(manifest.files.some((file) => file.path === 'attachments/linked.bin'), false);
      assert.equal((await f.manager.verify(backup.id)).verified, true);
    }
  } finally {
    f.cleanup();
  }
});

test('rejects invalid backup identifiers and ignores non-lmx renderer keys', async () => {
  const f = fixture();
  try {
    await assert.rejects(() => f.manager.verify('../settings.json'), /Invalid backup identifier/);
    const backup = await f.manager.create({ 'not-lmx': 'skip', 'lmx.keep': 'yes' });
    const manifest = JSON.parse(fs.readFileSync(path.join(f.root, 'backups', backup.id, 'manifest.json'), 'utf8'));
    const snapshotFile = manifest.files.find((file) => file.path === 'renderer-localstorage.json');
    const snapshot = JSON.parse(fs.readFileSync(path.join(f.root, 'backups', backup.id, snapshotFile.path), 'utf8'));
    assert.deepEqual(snapshot, { 'lmx.keep': 'yes' });
  } finally {
    f.cleanup();
  }
});

test('restore preview verifies allowlisted contents and reports vault implications', async () => {
  const f = fixture();
  try {
    fs.writeFileSync(path.join(f.root, 'settings.json'), '{"theme":"dark"}');
    fs.writeFileSync(path.join(f.root, 'vault.bin'), 'encrypted');
    fs.writeFileSync(path.join(f.root, 'lock.json'), '{"v":1}');
    const backup = await f.manager.create({ 'lmx.theme': 'dark', 'lmx.scale': '1' });
    const preview = await f.manager.preview(backup.id);
    assert.equal(preview.compatible, true);
    assert.equal(preview.containsEncryptedVault, true);
    assert.equal(preview.rendererPreferenceCount, 2);
    assert.ok(preview.warnings.some((warning) => warning.includes('PIN and vault contents')));
    assert.ok(preview.files.includes('vault.bin'));
  } finally {
    f.cleanup();
  }
});

test('restore preview rejects paths outside the recovery allowlist', async () => {
  const f = fixture();
  try {
    const backup = await f.manager.create();
    const directory = path.join(f.root, 'backups', backup.id);
    const manifestPath = path.join(directory, 'manifest.json');
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    const payload = Buffer.from('unexpected');
    fs.writeFileSync(path.join(directory, 'outside.txt'), payload);
    manifest.files.push({ path: 'outside.txt', size: payload.length, sha256: require('node:crypto').createHash('sha256').update(payload).digest('hex') });
    manifest.totalBytes += payload.length;
    fs.writeFileSync(manifestPath, JSON.stringify(manifest));
    await assert.rejects(() => f.manager.preview(backup.id), /outside the recovery allowlist/);
  } finally {
    f.cleanup();
  }
});

test('restore preview rejects an incomplete encrypted vault pair', async () => {
  const f = fixture();
  try {
    fs.writeFileSync(path.join(f.root, 'vault.bin'), 'encrypted');
    const backup = await f.manager.create();
    await assert.rejects(() => f.manager.preview(backup.id), /incomplete or inconsistent encrypted-vault pair/);
  } finally {
    f.cleanup();
  }
});

test('verification rejects a symlinked parent directory inside a snapshot', async () => {
  const f = fixture();
  try {
    const source = path.join(f.root, 'attachments');
    fs.mkdirSync(source, { recursive: true });
    fs.writeFileSync(path.join(source, 'payload.bin'), 'known-payload');
    const backup = await f.manager.create();
    const snapshot = path.join(f.root, 'backups', backup.id);
    fs.rmSync(path.join(snapshot, 'attachments'), { recursive: true, force: true });
    const outside = path.join(f.root, 'outside');
    fs.mkdirSync(outside);
    fs.writeFileSync(path.join(outside, 'payload.bin'), 'known-payload');
    fs.symlinkSync(outside, path.join(snapshot, 'attachments'), 'dir');
    await assert.rejects(() => f.manager.verify(backup.id), /integrity check failed/);
  } finally {
    f.cleanup();
  }
});
