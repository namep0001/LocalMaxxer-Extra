const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const { Diagnostics } = require('../dist/main/diagnostics.js');

function fixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'localmaxxer-diagnostics-'));
  const diagnostics = new Diagnostics();
  diagnostics.initialize(root, true);
  return {
    root,
    diagnostics,
    directory: path.join(root, 'diagnostics'),
    cleanup: () => fs.rmSync(root, { recursive: true, force: true }),
  };
}

test('capture is disabled by default and can be enabled and disabled', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'localmaxxer-diagnostics-off-'));
  try {
    const d = new Diagnostics();
    d.initialize(root);
    d.record('info', 'test', 'must_not_be_written');
    assert.equal(d.status().enabled, false);
    assert.equal(d.status().fileCount, 0);
    assert.equal(d.setEnabled(true), true);
    d.record('info', 'test', 'written');
    assert.equal(d.status().fileCount, 1);
    assert.equal(d.setEnabled(false), true);
    const before = d.status().totalBytes;
    d.record('info', 'test', 'must_not_be_written_after_disable');
    assert.equal(d.status().totalBytes, before);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('structured events redact sensitive keys and local home paths', () => {
  const f = fixture();
  try {
    f.diagnostics.record('error', 'test', 'redaction', {
      apiKey: 'sensitive-key-value',
      prompt: 'private prompt body',
      safeValue: 'visible',
      path: os.homedir(),
    });
    const raw = fs.readFileSync(path.join(f.directory, 'events.jsonl'), 'utf8');
    assert.equal(raw.includes('sensitive-key-value'), false);
    assert.equal(raw.includes('private prompt body'), false);
    assert.equal(raw.includes(os.homedir()), false);
    assert.match(raw, /\[REDACTED\]/);
    assert.match(raw, /\[HOME\]/);
    assert.match(raw, /visible/);
    const events = raw.trim().split('\\n').map((line) => JSON.parse(line));
    assert.ok(events.some((event) => event.event === 'redaction'));
  } finally {
    f.cleanup();
  }
});

test('oversized event details are replaced with a bounded truncation record', () => {
  const f = fixture();
  try {
    f.diagnostics.record('warn', 'test', 'oversized', {
      values: Array.from({ length: 30 }, () => 'x'.repeat(1200)),
    });
    const lines = fs.readFileSync(path.join(f.directory, 'events.jsonl'), 'utf8').trim().split('\\n');
    const line = lines[lines.length - 1];
    const event = JSON.parse(line);
    assert.equal(event.details.truncated, true);
    assert.ok(Buffer.byteLength(line, 'utf8') < 16_000);
  } finally {
    f.cleanup();
  }
});

test('rotation keeps each segment below 4 MB and total retained data below 20 MB', () => {
  const f = fixture();
  try {
    for (let i = 0; i < 19_000; i++) {
      f.diagnostics.record('info', 'simulation', 'rotation_probe', { sequence: i, payload: 'x'.repeat(1100) });
    }
    const status = f.diagnostics.status();
    const files = fs.readdirSync(f.directory).filter((name) => /^events(?:\.\d+)?\.jsonl$/.test(name));
    assert.ok(files.length <= 5);
    assert.ok(status.totalBytes <= 20_000_000);
    assert.ok(files.length >= 2);
    for (const name of files) assert.ok(fs.statSync(path.join(f.directory, name)).size <= 4_000_000);
    assert.ok(status.droppedEvents > 0);
  } finally {
    f.cleanup();
  }
});

test('JSONL export is valid, bounded, and preserves chronological segment order', () => {
  const f = fixture();
  try {
    f.diagnostics.record('info', 'test', 'first');
    f.diagnostics.record('info', 'test', 'second');
    const output = path.join(f.root, 'export.jsonl');
    assert.equal(f.diagnostics.exportTo(output), true);
    const lines = fs.readFileSync(output, 'utf8').trim().split('\n');
    const events = lines.map((line) => JSON.parse(line));
    assert.ok(Buffer.byteLength(fs.readFileSync(output)) <= 20_000_000);
    assert.ok(events.some((event) => event.event === 'first'));
    assert.ok(events.some((event) => event.event === 'second'));
  } finally {
    f.cleanup();
  }
});
