# PROJECT_STATUS.md — LocalMaxxer-Extra

## Current Project State
**Repository:** https://github.com/namep0001/LocalMaxxer-Extra  
**Default branch:** `main`  
**Active development branch:** `development/phase-0-capability-audit`  
**Official upstream:** `LocalMaxxer/LocalMaxxer`  
**Upstream baseline:** release `v0.4.0`, release tag commit `3a7eed25bc9c2080fd0a0a2142c5a88682bb5516`, upstream main `e8f3840cabc71c52185e817070ef6dfb2c8b302d`  
**Project stage:** Foundation and capability audit complete; upstream-maintenance, simulation-first, and diagnostics policies established on the development branch.

## Confirmed Project Constraints
- Personal fork; extend existing LocalMaxxer functionality instead of rebuilding it.
- Keep upstream compatibility and maintainability as high priorities.
- Fixed hardware is immutable as documented in `PROJECT_CHARTER.md`.
- Core inference-engine work is not a primary priority.
- GUI-first user experience.
- No unrequested releases, deployments, publishing, or changes to `main`.
- Application self-update checks/downloads/installs are disabled on the development branch. Upstream source monitoring and repository synchronization are separate.

## Upstream State
- Fork `main` and official upstream `main` were verified at the same SHA: `e8f3840cabc71c52185e817070ef6dfb2c8b302d`.
- Latest official release inspected: `v0.4.0`, published 2026-12-30.
- App package `updateRepo` is empty on this development branch, so `checkUpdate()` reports the source as unconfigured and no update asset can be offered or installed through the normal UI flow.
- `.github/workflows/upstream-monitor.yml` is prepared on this development branch. It mirrors upstream main to `upstream/main` and opens a review issue when either upstream main or the latest official release advances.
- GitHub scheduled workflows run only when the workflow exists on the repository's default branch. Because `main` is intentionally untouched, daily automatic monitoring is not active yet. The workflow can be manually dispatched from this branch; scheduled monitoring becomes active only after the user authorizes merging the workflow into `main`.
- The monitor does not merge upstream into custom development, publish releases, or update the installed application.

## Development Rules Added
- Simulation-first development; no repeated manual test requests between small changes.
- User tests at milestone boundaries only, at their discretion.
- Every upstream deviation must be documented and re-reviewed on each upstream update.
- Resolved deviations are removed from active code and archived with evidence.
- Opt-in diagnostic/test mode, backups, redaction, and GitHub-friendly logs under 25 MiB are mandatory design requirements.
- No release/publishing workflow changes beyond source monitoring.

## Active Deviation
- `DEV-2027-001`: temporarily disable the packaged application's self-updater by setting `app/package.json:updateRepo` to an empty string. Keep the updater implementation intact; re-review the override on each official upstream update.

## Audit Results
The source-level audit is documented in `CAPABILITY_AUDIT.md`. Existing chat persistence, compaction, vault, agent tools, browser research, Skills, MaxxBot scheduling, PC control, and media/document workflows already exist. Cross-conversation memory retrieval, granular memory deletion, durable checkpoints/recovery, first-class project history, dynamic tool/MCP lifecycle, and creative-app integrations remain candidate gaps requiring detailed tracing.

## Build and Test Baseline
Identified commands:
- `cd app && npm ci && npm run typecheck`
- `cd app && npm run build`
- `cd engine && cargo check`
- `cd engine && cargo test`
- Windows packaging: `powershell -ep bypass -file scripts\\package-windows.ps1`

The GitHub Actions workflow runs `npm ci`, main/renderer typecheck, build, and all Node unit tests on Node.js 22. The latest run validates the current development branch on Ubuntu. Cargo checks and Windows packaging/runtime/GUI validation have not been executed in this remote editing session.

## Pending Work
- [x] Read project instructions and planning documents.
- [x] Inspect repository branch state and compare against upstream.
- [x] Inspect major application and engine source paths.
- [x] Record initial capability gap findings.
- [x] Define upstream deviation tracking and archive rules.
- [x] Define simulation-first milestone testing policy.
- [x] Define opt-in diagnostics, backup, redaction, and log-size requirements.
- [x] Prepare upstream monitor workflow on development branch.
- [ ] Verify updater UI behavior after the update source is disabled.
- [ ] Authorize and merge the upstream monitor workflow into `main` to activate its daily schedule.
- [x] Implement opt-in diagnostic mode, bounded rotating log collector, backup creation/verification, and restore preflight.
- [ ] Implement transactional restore, rollback journal, and interrupted-restore recovery.
- [ ] Verify the upstream monitor workflow through a manual dispatch.
- [ ] Verify clean baseline build on the user's fixed Windows environment.
- [ ] Trace task persistence, MaxxBot run storage, and restart recovery in detail.

## Change Log
### 2027-01-01 — Development policy and compatibility foundation
- Added mandatory simulation-first and milestone-only user-testing rules.
- Added detailed upstream deviation ledger/review/archive policy.
- Recorded the temporary self-update configuration override as `DEV-2027-001`.
- Added backup, recovery, diagnostic mode, privacy, and 25 MiB log cap requirements.
- Disabled the app self-updater by clearing its configured release repository on the development branch.
- Prepared an upstream mirror and review-notification workflow; daily scheduling awaits authorized integration into the default branch.
- Kept the official upstream source channel separate from the application's updater.
- No application feature code, inference behavior, release, or deployment was changed.
- Local build and runtime verification remain pending.


## Current Milestone — Diagnostic Foundation (Implementation in progress)
- [x] Add opt-in structured JSONL logger in the Electron main process.
- [x] Add bounded rotation: five segments, 4 MB per segment, 20 MB total.
- [x] Add per-event size cap and recursive secret/content-key redaction.
- [x] Capture renderer console errors/warnings, renderer process exit and unresponsive state.
- [x] Capture uncaught process exceptions and unhandled promise rejections.
- [x] Expose enable/disable, status, open-folder and JSONL export through validated IPC.
- [x] Add Settings → Diagnostics & testing controls.
- [x] Add app TypeScript CI typecheck/build workflow.
- [x] Verify the validation workflow completes successfully (run 53060448118).
- [x] Run deterministic tests for rotation, cap enforcement, redaction and export.
- [ ] Add correlation IDs and instrumentation to engine requests, agent/tool calls, downloads and persistence operations.
- [ ] Implement user-data backup manifests, atomic snapshots, retention and restore preview.
- [ ] Implement recovery tests using copied fixtures and simulated interrupted writes.
- [ ] Prepare the first milestone test package for the user's chosen test window.

### Evidence and limitations
- Source-level checks confirm the diagnostics module is imported, the old unbounded per-window `ui.log` truncation block is removed, IPC is exposed through the preload bridge, and the renderer settings controls call the new API.
- GitHub Actions validation has been added but has not yet been observed running.
- No local TypeScript build, GUI run, log rotation, export, or backup restore has been executed in this session.
- Diagnostic capture remains off by default. Use Settings → Diagnostics & testing to enable it when a milestone is being tested.


## Backup & Recovery Progress
- [x] Implement asynchronous, local backup snapshots.
- [x] Include chats, settings, encrypted vault files, attachments, Skills and renderer preference snapshot.
- [x] Exclude model weights, caches, diagnostics and backup recursion.
- [x] Add versioned manifest and SHA-256 verification.
- [x] Add temporary staging and atomic directory rename.
- [x] Add 512 MB per-snapshot cap and three-snapshot retention.
- [x] Add Settings controls for create, list, verify and open folder.
- [x] Add deterministic backup tests and include them in CI.
- [x] Confirm CI passes the combined diagnostics and backup test suites (run 53060448118: typecheck, build, 9 tests passed).
- [x] Implement non-destructive restore preview, SHA-256 re-verification, allowlist enforcement, renderer preference validation, and encrypted-vault pair checks.\n- [x] Implement pre-restore safety snapshot, transactional replacement, durable rollback journal, and interrupted-restore recovery.
- [ ] Simulate interrupted restore and corrupted/missing backup files.


## Latest Validation
- **CI run:** [Validate application #53204942409](https://github.com/namep0001/LocalMaxxer-Extra/actions/runs/53204942409) — success on exact branch head `9455066c63c145193561bdd34fffd3c6d0f8be57`.
- Typecheck: passed.
- Build: passed.
- Unit tests: 13 passed, 0 failed.
- Test environment: GitHub-hosted Ubuntu runner, Node.js 22.
- Windows 10 GUI/runtime validation remains pending and is intentionally deferred to a user-selected milestone test.


## Restore Preflight Milestone — 2027-01-02
- [x] Add a read-only preview action for each backup.
- [x] Re-verify every snapshot file before preview.
- [x] Reject duplicate paths, unsafe paths, and payload files outside the backup allowlist.
- [x] Require encrypted vault and lock files to be present together and match the manifest flag.
- [x] Validate renderer preference JSON and reject secure-vault keys in the plain snapshot.
- [x] Surface app-version, vault/PIN, renderer-preference, and chat-fallback warnings.
- [x] Add automated tests for valid preview and malformed backup rejection.
- [x] Implement component-by-component symlink rejection during backup verification to prevent parent-directory link traversal.
- [ ] Implement transactional restore and rollback; restore remains disabled until this is complete.


## Transactional restore milestone (2027-01-02)

- [x] Add staged allowlisted replacement for application data, attachments, skills, and renderer preferences.
- [x] Create a pre-restore safety snapshot while preserving the selected restore point from retention pruning.
- [x] Add a two-slot durable journal and startup rollback for interrupted restores.
- [x] Keep vault and lock files paired through the existing preflight checks; vault bytes and PIN format remain unchanged.
- [x] Require no active agent, shell, image, or video work in the renderer before restore; flush the current vault before requesting it.
- [x] Stop the local engine and close agent browsers before replacement; no global agent/filesystem lock is added.
- [x] Add automated restore transaction tests.
- [ ] Validate the complete restore flow on Windows 10 with real LocalMaxxer data before declaring the feature runtime-verified.

- Restore transaction CI validation: run 53209018711 passed TypeScript type-check, production build, and all 18 automated tests. Windows runtime testing remains pending.
