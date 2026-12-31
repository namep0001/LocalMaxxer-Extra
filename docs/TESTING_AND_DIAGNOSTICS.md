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
