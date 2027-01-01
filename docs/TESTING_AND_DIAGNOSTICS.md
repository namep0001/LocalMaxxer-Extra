# Simulation, Milestone Testing, Backups, and Diagnostics

## 1. User testing cadence
The user does not test every small feature. The development process is simulation-first, and the user chooses when to test a milestone.

A milestone must include:
- scoped requirements and acceptance criteria;
- source/architecture review;
- simulated normal and failure scenarios;
- automated test/typecheck/build results where executable in the available environment;
- known unverified behavior and assumptions;
- a milestone handoff with concise manual test steps and a diagnostic export path.

Do not request repetitive manual checks during implementation. Wait for the user to decide when a milestone is ready for their test. Do not interpret lack of feedback as approval or as a reason to stop internal validation.

## 2. Simulation and automated validation
For each feature, model its states, inputs, outputs, persistence effects, and external dependencies. Test or simulate:
- expected successful operation;
- empty, malformed, oversized, and boundary inputs;
- unavailable services, timeouts, permission failures, disk-full conditions, and interrupted operations;
- cancellation and repeated invocation;
- application close/restart and recovery;
- corrupted or stale persisted data;
- concurrent operations and race conditions where applicable;
- resource consumption against the fixed hardware profile;
- compatibility with existing user data and upstream APIs.

Use unit tests, integration tests, deterministic fixtures, mocks/fakes, static analysis, type checks, and headless automation. A simulation is a reasoned model, not proof of runtime correctness. Reports must label evidence precisely.

## 3. Opt-in diagnostic/test mode
The future app implementation must provide an obvious GUI control to enable diagnostic/test mode for a user-selected testing session. It is disabled by default.

When enabled, diagnostics should capture useful engineering evidence:
- application version, build identifier, OS/platform and architecture;
- active milestone/test profile and diagnostic-mode state;
- timestamped structured events with severity and subsystem;
- correlation IDs for each user action, task, agent run, download, update, tool invocation, and recovery operation;
- operation start/end, duration, result, retry, cancellation, and failure reason;
- sanitized error messages and stack traces;
- relevant state transitions and non-sensitive configuration;
- backup, restore, migration, and recovery events;
- diagnostic collector health, dropped-event counts, and rotation events.

Logs should be UTF-8 JSON Lines (JSONL) or plain text, readable in GitHub diffs and issue attachments. Use stable field names and ISO-8601 UTC timestamps.

## 4. Strict size cap and rotation
The entire exportable diagnostic bundle must remain **below 25 MiB**, with a hard maximum of **25,000,000 bytes**.

Required behavior:
- Rotate logs before writing would exceed the bundle budget.
- Keep a small bounded set of recent rotated logs.
- Prefer recent errors and events correlated with the active failing task.
- Never silently create an oversized archive.
- Include a manifest with file names, sizes, time ranges, app version, and redaction status.
- Check the final compressed and uncompressed sizes; reject export if either violates the configured cap.
- Use a clear warning if older events had to be removed to stay within the limit.
- Never commit diagnostic logs or generated bundles to Git.

## 5. Privacy and redaction
Diagnostics are private by default. Never include:
- API keys, access tokens, passwords, cookies, private keys, or authorization headers;
- full prompts, complete conversations, personal documents, file contents, or model outputs by default;
- secrets embedded in environment variables or command lines;
- unnecessary usernames, home-directory paths, or personally identifying details.

Use allowlisted fields and centralized redaction before persistence/export. If a user explicitly enables a narrowly scoped verbose trace, clearly identify what extra data is captured and require a deliberate opt-in. The user must be able to inspect the export before sharing it.

## 6. Backup and recovery system
Any feature that creates, edits, migrates, or deletes persistent data must define a recovery plan.

Minimum requirements as appropriate to the data:
- timestamped backups before schema migrations and destructive/bulk operations;
- atomic writes (write temporary file, flush, then rename) for critical state;
- checksum/manifest metadata to detect incomplete or corrupt backups;
- versioned backup format and source application/schema version;
- retention limits to prevent storage exhaustion;
- explicit restore/rollback operation with a preview of affected data;
- no silent overwrite of newer user data during restore;
- recovery tests using copied fixtures, including interrupted-write and corrupt-backup cases.

Backups must remain local and must not be uploaded to GitHub automatically. GitHub is for source and sanitized diagnostic evidence, not user-data backups.

## 7. Test-mode controls
Where practical, expose separate controls for:
- Enable/disable diagnostic capture;
- Enable additional verbose traces for a specific subsystem;
- Create a recovery backup now;
- Restore from a selected backup;
- Export a sanitized diagnostic bundle;
- View current log size, retained time range, and dropped/rotated events;
- Clear local diagnostic data.

All controls must clearly state whether they affect user data, storage, or performance. Diagnostic mode must never silently alter application behavior or enable destructive operations.

## 8. Milestone report format
Every milestone report must distinguish:
- **Simulated:** scenarios reasoned through or modeled.
- **Automated:** tests/checks actually executed, with result.
- **Runtime-confirmed:** behavior personally verified in a running app.
- **User-tested:** behavior tested by the user at a milestone boundary.
- **Unverified:** behavior requiring a later test or unavailable environment.

Do not claim that a build, runtime, GUI, backup restore, or recovery path passed unless it was actually executed.


## 9. Implemented diagnostic foundation — Milestone 1

The first diagnostic implementation is present on the development branch.

### Implemented
- Main-process structured JSON Lines event logger at `app/src/main/diagnostics.ts`.
- Capture is disabled by default. It can be enabled in Settings → Diagnostics & testing, or for a developer session with `LMX_DIAGNOSTICS=1`.
- The setting is persisted in the existing application settings file.
- Main-process uncaught-exception monitor and unhandled-rejection capture.
- Renderer console warnings/errors, renderer crashes and unresponsive events.
- Timestamp, severity, subsystem, event name, optional correlation ID, duration and result fields.
- Recursive allowlist-style structure limits and key-based secret/content redaction.
- Log rotation using five files of up to 4 MB each; total retained event data is capped at 20,000,000 bytes (20 MB), below the 25 MB project limit.
- Per-event size cap of 16 KB; oversized events are replaced with a truncation record.
- Settings controls to enable/disable capture, open the local diagnostics folder, and export retained logs as one UTF-8 `.jsonl` file.
- Git ignore rules exclude the local diagnostics folder and exported test artifacts.

### Current limitations
- This milestone does not yet instrument every engine request, tool execution, download, backup, migration, or agent operation. Correlation IDs and operation-level instrumentation will be added incrementally.
- Dropped-event counts are currently process-local and reset on restart; the JSONL event history itself is retained.
- Export is a plain JSONL file, not a compressed archive. It is intentionally easy to inspect and attach to a GitHub issue.
- Backup creation, backup manifests, retention policy, restore preview, and recovery testing are not implemented yet.
- No UI controls for verbose subsystem traces or clearing logs have been added yet.
- The logger's existence and source-level limits have been inspected, but no runtime rotation, redaction, or export test has yet been executed.

### Privacy behavior
Do not pass prompts, conversation bodies, document text, model output, shell command contents, API credentials, cookies, or authorization headers into diagnostic events. Log operation identifiers, state transitions, sanitized error metadata, timings, and outcome codes. Treat stack traces as sensitive diagnostic material and inspect the exported file before sharing it.

### Required verification matrix
| Scenario | Expected result | Evidence status |
|---|---|---|
| Capture disabled on first run | No event file is written | Source-inspected; runtime pending |
| Enable capture in settings | Setting persists and a session event is written | Source-inspected; runtime pending |
| Disable capture | Disable event is written, then further events stop | Source-inspected; runtime pending |
| Renderer warning/error | Sanitized JSONL event is appended | Source-inspected; runtime pending |
| Renderer crash/unresponsive | Error event is appended | Source-inspected; runtime pending |
| Secret-like object keys | Values are replaced with `[REDACTED]` | Source-inspected; runtime pending |
| Event larger than 16 KB | Event details are truncated | Source-inspected; runtime pending |
| Log segment exceeds 4 MB | Rotation occurs | Source-inspected; runtime pending |
| Total log exceeds budget | Oldest segments are pruned before append | Source-inspected; runtime pending |
| Export | One valid JSONL file is saved within the size cap | Source-inspected; runtime pending |
| Export cancellation | No file is written and application state is unchanged | Source-inspected; runtime pending |

A CI workflow now runs the app TypeScript typecheck and build for development branches. A green CI run is still required before this milestone can be marked build-validated.


## 10. Implemented local backup foundation — Milestone 1

### Included in a snapshot
- Main-process settings: `settings.json`.
- Chat data and the existing fallback: `chats.json`, `chats.json.bak`.
- App-lock data: `vault.bin` and `lock.json`, copied byte-for-byte so encrypted vault data remains encrypted.
- Chat attachments.
- User Skills.
- Model catalog and drafter metadata where present.
- A renderer `localStorage` snapshot supplied through the trusted application IPC bridge.

### Excluded
- Model weights and downloaded model files.
- Runtime caches, temporary files, diagnostics, and previous backup folders.
- Application installation files and external folders chosen by the user.

### Snapshot integrity and retention
- Each snapshot is staged in a temporary directory and renamed into place only after its files and manifest have been written.
- The versioned manifest records the snapshot ID, timestamp, app version, file list, byte sizes, SHA-256 checksums, and whether the encrypted vault pair is present.
- Symlinks are skipped during capture and rejected during verification.
- Each snapshot is limited to 512 MB.
- The three newest snapshots are retained, with a 1.536 GB total payload ceiling.
- Backup creation and verification use asynchronous file operations to avoid blocking the Electron main process during large copies.
- The UI can create a snapshot, list recent snapshots, verify integrity, and open the backup directory.

### Restore status
Restore is deliberately not exposed yet. The next recovery milestone must implement:
1. A preview showing exactly which files and settings would be restored.
2. Compatibility checks for app/schema versions and the app-lock state.
3. Staging and verification before any live data is replaced.
4. A pre-restore safety snapshot.
5. Atomic replacement/rollback, including recovery from interrupted restore.
6. A restart handoff and post-restore integrity check.

Do not manually copy backup files over a running app profile. The current feature creates and verifies snapshots only.

### Backup test matrix
| Scenario | Expected result | Evidence status |
|---|---|---|
| Snapshot includes app settings and chats | Files and manifest entries are present | Automated test passed in GitHub Actions |
| App lock enabled | Encrypted vault and lock metadata are copied unchanged | Automated test passed in GitHub Actions |
| Renderer preferences | Only `lmx.*` string keys are included | Automated test passed in GitHub Actions |
| Models and diagnostics | Excluded from snapshots | Automated test passed in GitHub Actions |
| Symlink in an included directory | Link is skipped, never followed | Automated test passed in GitHub Actions |
| Modified backup file | SHA-256 verification fails | Automated test passed in GitHub Actions |
| Four snapshots created | Only three remain | Automated test passed in GitHub Actions |
| Unsafe backup ID/path | Verification rejects it | Automated test passed in GitHub Actions |
| Restore preview and rollback | Not implemented | Future milestone |

The current backup feature is a local recovery foundation, not a complete restore workflow.


## 11. CI validation result — 2027-01-01

**Workflow:** `Validate application`  
**Run:** [53060448118](https://github.com/namep0001/LocalMaxxer-Extra/actions/runs/53060448118)  
**Result:** success

- Locked dependency installation: passed.
- Main-process and renderer TypeScript typecheck: passed.
- Main-process and renderer build: passed.
- Diagnostics and backup test suites: 9 passed, 0 failed.
- Diagnostics tests cover disabled/default behavior, enable/disable, redaction, path redaction, event truncation, rotation, 20 MB cap, JSONL export and chronological order.
- Backup tests cover manifest creation, encrypted vault preservation, renderer settings filtering, excluded data, symlink skipping, SHA-256 tamper detection, retention, and invalid identifiers.

This validates the Linux Node 22 application TypeScript build and deterministic unit tests. It does not establish Windows GUI/runtime correctness or validate restore, which remains unimplemented.


## 12. Restore preflight — 2027-01-02

The Settings page now exposes a read-only **Preview** action for each snapshot. Preview performs a fresh SHA-256 verification, rejects duplicate or unsafe paths, enforces the same explicit recovery allowlist as snapshot creation, checks that `vault.bin` and `lock.json` are a consistent pair, and validates the renderer preference JSON before showing a preflight result.

Verification walks each path component with `lstat`. A symlinked parent directory is rejected, even when the final file itself appears to be a regular file. This prevents a crafted backup tree from redirecting reads outside the snapshot directory.

Preview warnings identify:
- app-version mismatch requiring compatibility review;
- the PIN/vault state that would accompany a future restore;
- renderer preferences that would need replacement rather than a merge;
- absence of both the primary chat database and its fallback.

Preview does not modify live application data. Restore remains disabled until pre-restore safety snapshots, staged replacement, a durable transaction journal, rollback, and interrupted-operation recovery are implemented.

**Validation:** [CI run 53204942409](https://github.com/namep0001/LocalMaxxer-Extra/actions/runs/53204942409) passed typecheck, build, and 13 unit tests on Ubuntu/Node 22. Windows runtime testing remains pending.


## Transactional restore validation

- CI run 53209018711 passed type-check, build, and 18 automated tests, including staged replacement, startup rollback, committed transaction cleanup, and symlink rejection.
- Restore requires a fresh verified preview and a pre-restore safety snapshot. It is restricted to the documented application-data allowlist.
- Windows 10 GUI/runtime validation with real user data is still required before treating restore as runtime-verified.
