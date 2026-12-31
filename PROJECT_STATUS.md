# PROJECT_STATUS.md — LocalMaxxer-Extra

## Current Project State
**Repository:** https://github.com/namep0001/LocalMaxxer-Extra  
**Default branch:** `main`  
**Active development branch:** `development/phase-0-capability-audit`  
**Official upstream:** `LocalMaxxer/LocalMaxxer`  
**Upstream baseline:** release `v0.4.0`, commit `e8f3840cabc71c52185e817070ef6dfb2c8b302d`  
**Project stage:** Foundation and capability audit complete; upstream-maintenance, simulation-first, and diagnostics rules being established.

## Confirmed Project Constraints
- Personal fork; extend existing LocalMaxxer functionality instead of rebuilding it.
- Keep upstream compatibility and maintainability as high priorities.
- Fixed hardware is immutable as documented in `PROJECT_CHARTER.md`.
- Core inference-engine work is not a primary priority.
- GUI-first user experience.
- No unrequested releases, deployments, publishing, or changes to `main`.
- Application self-update checks/downloads/installs are disabled for now. Upstream source monitoring and repository synchronization remain separate and active.

## Upstream State
- Fork `main` and official upstream `main` were verified at the same SHA: `e8f3840cabc71c52185e817070ef6dfb2c8b302d`.
- Latest official release inspected: `v0.4.0`, published 2026-12-30.
- App package's `updateRepo` is being cleared on the development branch to disable the app's self-updater without removing updater implementation.
- The dedicated upstream monitor will mirror upstream main and notify the project when the upstream baseline advances. It will not merge upstream into custom development automatically.

## Development Rules Added
- Simulation-first development; no repeated manual test requests between small changes.
- User tests at milestone boundaries only, at their discretion.
- Every upstream deviation must be documented and re-reviewed on each upstream update.
- Resolved deviations are removed from active code and archived with evidence.
- Opt-in diagnostic/test mode, backups, redaction, and GitHub-friendly logs under 25 MiB are mandatory design requirements.
- No release/publishing workflow changes beyond source monitoring.

## Audit Results
The source-level audit is documented in `CAPABILITY_AUDIT.md`. Existing chat persistence, compaction, vault, agent tools, browser research, Skills, MaxxBot scheduling, PC control, and media/document workflows already exist. Cross-conversation memory retrieval, granular memory deletion, durable checkpoints/recovery, first-class project history, dynamic tool/MCP lifecycle, and creative-app integrations remain candidate gaps requiring detailed tracing.

## Build and Test Baseline
Identified commands:
- `cd app && npm ci && npm run typecheck`
- `cd app && npm run build`
- `cd engine && cargo check`
- `cd engine && cargo test`
- Windows packaging: `powershell -ep bypass -file scripts\\package-windows.ps1`

These commands have not been executed in this remote repository editing session. No build, runtime, or GUI test result is claimed. The current changes are documentation/configuration only and remain unverified by a local build.

## Pending Work
- [x] Read project instructions and planning documents.
- [x] Inspect repository branch state and compare against upstream.
- [x] Inspect major application and engine source paths.
- [x] Record initial capability gap findings.
- [x] Define upstream deviation tracking and archive rules.
- [x] Define simulation-first milestone testing policy.
- [x] Define opt-in diagnostics, backup, redaction, and log-size requirements.
- [ ] Verify updater UI behavior after the update source is disabled.
- [ ] Implement and test diagnostic mode, rotating log collector, backup/restore controls, and export bundle.
- [ ] Implement and verify upstream monitoring workflow.
- [ ] Verify clean baseline build on the user's fixed Windows environment.
- [ ] Trace task persistence, MaxxBot run storage, and restart recovery in detail.

## Change Log
### 2027-01-01 — Development policy and compatibility foundation
- Added mandatory simulation-first and milestone-only user-testing rules.
- Added detailed upstream deviation ledger/review/archive policy.
- Added backup, recovery, diagnostic mode, privacy, and 25 MiB log cap requirements.
- Disabled the app self-updater by clearing its configured release repository on the development branch.
- Kept official upstream source monitoring separate from the application's updater.
- No application feature code, inference behavior, release, or deployment was changed.
- Local build and runtime verification remain pending.
