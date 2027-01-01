const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { applyRecoverySnapshot, recoverPendingRestore } = require('../dist/main/restore.js');

function fixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'localmaxxer-restore-'));
  const snapshot = path.join(root, 'snapshot');
  const userData = path.join(root, 'user-data');
  fs.mkdirSync(snapshot, { recursive: true });
  fs.mkdirSync(userData, { recursive: true });
  return { root, snapshot, userData, close: () => fs.rmSync(root, { recursive: true, force: true }) };
}

test('restores allowlisted files and replaces managed directories', () => {
  const f = fixture();
  try {
    fs.writeFileSync(path.join(f.userData, 'settings.json'), '{"old":true}');
    fs.mkdirSync(path.join(f.userData, 'attachments'));
    fs.writeFileSync(path.join(f.userData, 'attachments', 'old.bin'), 'old');
    fs.mkdirSync(path.join(f.snapshot, 'attachments'));
    fs.writeFileSync(path.join(f.snapshot, 'settings.json'), '{"new":true}');
    fs.writeFileSync(path.join(f.snapshot, 'attachments', 'new.bin'), 'new');
    fs.writeFileSync(path.join(f.snapshot, 'renderer-localstorage.json'), JSON.stringify({ 'lmx.theme': '"dark"' }));
    applyRecoverySnapshot(f.userData, f.snapshot, ['settings.json', 'attachments/new.bin', 'renderer-localstorage.json']);
    assert.equal(fs.readFileSync(path.join(f.userData, 'settings.json'), 'utf8'), '{"new":true}');
    assert.equal(fs.readFileSync(path.join(f.userData, 'attachments', 'new.bin'), 'utf8'), 'new');
    assert.equal(fs.existsSync(path.join(f.userData, 'attachments', 'old.bin')), false);
    assert.equal(fs.readFileSync(path.join(f.userData, 'restore-settings.json'), 'utf8'), JSON.stringify({ 'lmx.theme': '\"dark\"' }));
    assert.equal(fs.existsSync(path.join(f.userData, 'purge-local-storage')), true);
    assert.deepEqual(recoverPendingRestore(f.userData), { recovered: false, committed: false });
  } finally { f.close(); }
});

test('rejects unsafe or unsupported snapshot paths before touching live data', () => {
  const f = fixture();
  try {
    fs.writeFileSync(path.join(f.userData, 'settings.json'), 'keep');
    assert.throws(() => applyRecoverySnapshot(f.userData, f.snapshot, ['../settings.json']), /unsupported or unsafe/);
    assert.equal(fs.readFileSync(path.join(f.userData, 'settings.json'), 'utf8'), 'keep');
  } finally { f.close(); }
});

test('startup recovery rolls back an interrupted transaction', () => {
  const f = fixture();
  try {
    const tx = '.restore-test-1234';
    fs.mkdirSync(path.join(f.userData, tx, 'old'), { recursive: true });
    fs.writeFileSync(path.join(f.userData, tx, 'old', 'settings.json'), 'before');
    fs.writeFileSync(path.join(f.userData, 'settings.json'), 'partially-restored');
    const journal = { version: 1, sequence: 0, state: 'applying', directory: tx, entries: [{ target: 'settings.json', hadOriginal: true }] };
    fs.writeFileSync(path.join(f.userData, '.restore-transaction.a'), JSON.stringify(journal));
    assert.deepEqual(recoverPendingRestore(f.userData), { recovered: true, committed: false });
    assert.equal(fs.readFileSync(path.join(f.userData, 'settings.json'), 'utf8'), 'before');
    assert.equal(fs.existsSync(path.join(f.userData, tx)), false);
  } finally { f.close(); }
});

test('startup recovery keeps committed data and cleans transaction debris', () => {
  const f = fixture();
  try {
    const tx = '.restore-test-5678';
    fs.mkdirSync(path.join(f.userData, tx), { recursive: true });
    fs.writeFileSync(path.join(f.userData, 'settings.json'), 'committed');
    const journal = { version: 1, sequence: 1, state: 'committed', directory: tx, entries: [{ target: 'settings.json', hadOriginal: true }] };
    fs.writeFileSync(path.join(f.userData, '.restore-transaction.b'), JSON.stringify(journal));
    assert.deepEqual(recoverPendingRestore(f.userData), { recovered: true, committed: true });
    assert.equal(fs.readFileSync(path.join(f.userData, 'settings.json'), 'utf8'), 'committed');
    assert.equal(fs.existsSync(path.join(f.userData, tx)), false);
  } finally { f.close(); }
});

test('rejects symlinked files while staging', () => {
  const f = fixture();
  try {
    const outside = path.join(f.root, 'outside');
    fs.writeFileSync(outside, 'outside');
    fs.symlinkSync(outside, path.join(f.snapshot, 'settings.json'));
    assert.throws(() => applyRecoverySnapshot(f.userData, f.snapshot, ['settings.json']), /changed or became unsafe/);
  } finally { f.close(); }
});
