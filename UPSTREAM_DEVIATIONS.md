# Upstream Deviation Ledger — LocalMaxxer-Extra

This file is the authoritative record of every intentional code or behavior difference from `LocalMaxxer/LocalMaxxer`.

**Rule:** no intentional divergence may be introduced without an active entry here. If a patch spans multiple files, list every affected path. Keep entries factual and specific; link commits, upstream files, issues, tests, and release notes where available.

## Status definitions
- **ACTIVE — upstream not fixed:** retain the minimal custom implementation and re-evaluate it on every upstream update.
- **PARTIALLY RESOLVED:** upstream fixed part of the behavior; retain only the necessary residual difference.
- **PENDING REVIEW:** an upstream update was detected and the entry must be re-evaluated before further feature work in the affected area.
- **ARCHIVED — upstream fixed:** the custom patch was removed or replaced by the verified upstream implementation. Move the full entry to `docs/upstream-archive/YYYY-MM.md` and record evidence.

## Required entry template

Copy this template for every intentional code/behavior divergence:

```md
### DEV-YYYY-NNN — Short descriptive title
- **Status:** ACTIVE / PARTIALLY RESOLVED / PENDING REVIEW / ARCHIVED
- **Introduced:** YYYY-MM-DD
- **Local commit(s):** <SHA or pending>
- **Upstream baseline at introduction:** <release tag and main SHA>
- **Affected files/paths:** exact repository-relative paths
- **Affected behavior:** exact user-visible or internal behavior changed
- **Reason for divergence:** the requirement or defect that upstream does not satisfy
- **Technical reasoning:** why this implementation is required; relevant architecture and constraints
- **Evidence:** source locations, reproduction, logs, test/fixture names, or issue links
- **Alternatives considered:** upstream implementation, configuration, extension, external tool, and why each was accepted/rejected
- **Compatibility impact:** APIs, persisted data, installer, user settings, platforms, and migration concerns
- **Validation:** simulations and automated tests actually performed; user testing status
- **Upstream re-review:** release/tag, main SHA, date, files and behavior checked
- **Resolution/archive:** upstream fix commit/release, local removal commit, equivalence evidence (if resolved)
```

## Active deviations

### DEV-2027-001 — Temporarily disable the packaged application's self-updater
- **Status:** ACTIVE — temporary fork policy; re-review on each upstream release.
- **Introduced:** 2027-01-01
- **Local commit(s):** development-branch configuration commit; exact commit recorded in Git history.
- **Upstream baseline at introduction:** release `v0.4.0`; upstream `main` `e8f3840cabc71c52185e817070ef6dfb2c8b302d`.
- **Affected files/paths:** `app/package.json` (`updateRepo` set to an empty string).
- **Affected behavior:** the packaged app's update checker has no configured GitHub release repository, so it cannot offer or install an upstream release through the built-in self-update path.
- **Reason for divergence:** the user explicitly requested that application updates be disabled for now while source-level upstream tracking and integration continue in the fork.
- **Technical reasoning:** `app/src/main/update.ts` reads `updateRepo` from the app package. An empty value makes `configured` false and causes `checkUpdate()` to return before making a GitHub release request. Keeping the updater implementation intact makes later re-enablement a configuration decision.
- **Evidence:** `app/src/main/update.ts`, `pkg()`, and `checkUpdate()`; package configuration at the development branch.
- **Alternatives considered:** deleting updater code was rejected because it would create unnecessary source divergence and make re-enablement harder. Pointing the updater at the fork was rejected because updates are to remain disabled for now.
- **Compatibility impact:** does not change the product name, install paths, user-data paths, model storage, or persisted data. The update UI may report that no update source is configured; this UI state has not yet been runtime-verified.
- **Validation:** source path and configuration behavior inspected; JSON configuration fetched and checked. No local build or runtime test executed. User testing deferred to a milestone.
- **Upstream re-review:** inspect upstream updater and package configuration on each official update. Keep disabled until the user explicitly authorizes re-enabling it.
- **Resolution/archive:** pending user authorization to restore an update channel; archive only after the configuration override is removed and behavior is verified.

## Review discipline
1. Search the full ledger before creating a new entry; update an existing entry if it is the same defect.
2. Record the entry in the same commit as the custom implementation, or before it if the implementation spans multiple commits.
3. Re-review every active entry whenever upstream `main` advances and whenever a new official release is published.
4. Compare source code and tests, not release-note wording alone.
5. If upstream fully fixes the issue, port/adopt the verified fix, remove the custom patch, and archive the entry with evidence. Do not keep redundant fork-side code.
6. If upstream has not fixed it, port the smallest compatible patch to the new source and update paths, line references, reasoning, and validation.
7. If upstream partially fixes it, reduce the custom patch to the remaining delta and mark it PARTIALLY RESOLVED.
8. Never mark an entry archived until the custom code/configuration has actually been removed/replaced and the result has been checked.


### DEV-2027-002 — Add opt-in bounded diagnostics and settings controls
- **Status:** ACTIVE — fork-specific capability; re-review on every upstream release and relevant main update.
- **Introduced:** 2027-01-01
- **Local commit(s):** development branch commits beginning with `8260f4e`; implementation spans subsequent commits in this milestone.
- **Upstream baseline at introduction:** release `v0.4.0`; upstream `main` `e8f3840cabc71c52185e817070ef6dfb2c8b302d`.
- **Affected files/paths:** `app/src/main/diagnostics.ts`, `app/src/main/main.ts`, `app/src/main/preload.ts`, `app/src/renderer/api.ts`, `app/src/renderer/chat.ts`, `.github/workflows/validate-app.yml`, `docs/TESTING_AND_DIAGNOSTICS.md`, `PROJECT_STATUS.md`.
- **Affected behavior:** provides opt-in JSONL diagnostics, bounded rotation and export, renderer/process error capture, and Settings controls for capture and local log access.
- **Reason for divergence:** the user requires simulation-first development, milestone-only manual testing, and inspectable diagnostics under 25 MB to compensate for limited interim visual feedback.
- **Technical reasoning:** the Electron main process owns filesystem access and receives renderer events. A dedicated main-process logger keeps disk writes out of the sandboxed renderer. IPC is restricted to the trusted application origin. The logger is disabled by default and stores logs under the existing user-data directory.
- **Evidence:** `app/src/main/diagnostics.ts`; `lmx:diagnostics` handler in `app/src/main/main.ts`; preload bridge and typed renderer API; Settings → Diagnostics & testing in `app/src/renderer/chat.ts`.
- **Alternatives considered:** writing logs from the renderer was rejected because the renderer is sandboxed and should not own filesystem access. Unbounded `ui.log` output was rejected because it is reset on window creation and lacks a strict total size limit. Adding a logging dependency was rejected because Node's built-in filesystem and JSON serialization are sufficient for this initial layer.
- **Compatibility impact:** no chat schema, vault encryption, model format, engine protocol, install path, or user-data path changes. New settings key: `diagnosticsEnabled`. New local directory: `userData/diagnostics`. Existing `ui.log` capture is replaced by the structured diagnostics implementation.
- **Validation:** GitHub Actions run 53060448118 passed main/renderer typecheck, build, and all five diagnostics tests. No Windows runtime/GUI test is claimed. Rotation, redaction, export, and toggle behavior passed deterministic Node tests.
- **Upstream re-review:** inspect upstream diagnostics/logging, Electron IPC, renderer settings, and build workflows on every official update. Prefer upstream implementation if equivalent and compatible.
- **Resolution/archive:** archive only after upstream provides equivalent bounded opt-in diagnostics, the fork implementation is removed, and export/rotation/privacy behavior is verified.


### DEV-2027-003 — Add versioned local backup snapshots and integrity verification
- **Status:** ACTIVE — fork-specific recovery capability; re-review on every official release and relevant upstream main update.
- **Introduced:** 2027-01-01
- **Local commit(s):** development branch commits beginning with `f87232e`; implementation spans subsequent commits in this milestone.
- **Upstream baseline at introduction:** release `v0.4.0`; upstream `main` `e8f3840cabc71c52185e817070ef6dfb2c8b302d`.
- **Affected files/paths:** `app/src/main/backups.ts`, `app/src/main/main.ts`, `app/src/main/preload.ts`, `app/src/renderer/api.ts`, `app/src/renderer/chat.ts`, `app/tests/backups.test.cjs`, `app/package.json`, `.github/workflows/validate-app.yml`, `docs/TESTING_AND_DIAGNOSTICS.md`, `PROJECT_STATUS.md`.
- **Affected behavior:** creates local versioned snapshots of user data, verifies file integrity, lists recent snapshots, and exposes backup controls in Settings.
- **Reason for divergence:** the user requires substantial local backup and recovery capabilities to support milestone-only testing and make failures recoverable without frequent manual intervention.
- **Technical reasoning:** a main-process BackupManager owns filesystem access. It stages snapshots in a temporary directory, copies only an explicit allowlist, writes a manifest with SHA-256 checksums, and renames the staging directory only after successful completion. Encrypted vault and lock files are copied unchanged. Renderer preferences are passed through the trusted IPC bridge; model weights and caches are excluded to control storage use.
- **Evidence:** `app/src/main/backups.ts`; `lmx:backup` handler in `app/src/main/main.ts`; Settings → Backups & recovery in `app/src/renderer/chat.ts`; `app/tests/backups.test.cjs`.
- **Alternatives considered:** copying the entire user-data directory was rejected because it includes caches, model-related data, diagnostics and files that should not be part of a user-data recovery snapshot. Synchronous copy operations were rejected because large attachments could block the UI. A new archive dependency was rejected for this first snapshot format.
- **Compatibility impact:** no live data schema or app-lock format changes. Snapshot schema version is 1. New local storage location is `userData/backups/`. Current implementation creates and verifies snapshots; it does not restore or overwrite live data.
- **Validation:** GitHub Actions run 53060448118 passed all four backup tests, including snapshot contents, encrypted vault preservation, renderer preference filtering, symlink exclusion, checksum mismatch, retention and invalid IDs. No Windows runtime/GUI or restore test is claimed.
- **Upstream re-review:** inspect upstream backup/export, chat persistence, vault, and restore implementations on every official update. Prefer upstream code when equivalent and compatible.
- **Resolution/archive:** archive only after equivalent upstream recovery behavior is adopted, the fork-specific implementation is removed, and backup/restore integrity is verified.


### DEV-2027-004 — Add non-destructive recovery preflight
- **Status:** ACTIVE — restore-preparation capability; re-review on every official release and relevant upstream main update.
- **Introduced:** 2027-01-02
- **Local commit(s):** `6e9f6e7`, `0a857ef`, `1c03973`, `a015599`, `fbc021d`, `e8f5a92`, `85cecfaa`, `bde9245`, `88fa8a8`, `9455066`.
- **Upstream baseline at introduction:** release `v0.4.0`; upstream `main` `e8f3840cabc71c52185e817070ef6dfb2c8b302d`.
- **Affected files/paths:** `app/src/main/backups.ts`, `app/src/main/main.ts`, `app/src/renderer/api.ts`, `app/src/renderer/chat.ts`, `app/tests/backups.test.cjs`.
- **Affected behavior:** adds a non-destructive restore preview that re-verifies snapshot bytes, restricts restore candidates to the explicit backup allowlist, checks duplicate/unsafe paths and encrypted-vault pair consistency, validates renderer preference data, and reports compatibility/recovery warnings in Settings.
- **Reason for divergence:** restore must be preceded by a deterministic, integrity-checked preflight; an unchecked snapshot must never be eligible for destructive replacement.
- **Technical reasoning:** the preview reuses the SHA-256 verifier and independently enforces the recovery allowlist before any restore implementation exists. It checks vault.bin and lock.json as an indivisible pair and rejects secure renderer keys from the plain localStorage payload. App-version differences are surfaced as warnings pending a formal migration policy.
- **Alternatives considered:** enabling restore immediately was rejected until transactional staging, rollback journaling, and interrupted-operation recovery are implemented and tested. Trusting a valid checksum alone was rejected because a crafted manifest could contain paths outside the app's backup scope.
- **Compatibility impact:** no live user data is modified; backup schema remains version 1. Existing backup creation and verification remain unchanged. A new preview IPC action is added.
- **Validation:** GitHub Actions run [53204942409](https://github.com/namep0001/LocalMaxxer-Extra/actions/runs/53204942409) passed typecheck, build, and all 13 tests. New tests cover valid preview, allowlist escape rejection, incomplete vault-pair rejection, and symlinked parent-directory rejection. No Windows GUI/runtime test claimed.
- **Upstream re-review:** inspect upstream backup/restore, vault, and persistence code on each official update.
- **Resolution/archive:** pending equivalent upstream preflight or replacement by a compatible upstream implementation.


### DEV-2027-005 — Add transactional snapshot restore and startup rollback

- **Affected files/paths:** `app/src/main/restore.ts`, `app/src/main/backups.ts`, `app/src/main/main.ts`, `app/src/renderer/api.ts`, `app/src/renderer/store.ts`, `app/src/renderer/chat.ts`, `app/tests/restore.test.cjs`, `PROJECT_STATUS.md`.
- **Affected behavior:** restores allowlisted application data from a verified snapshot, first creates a safety snapshot, stages replacement data on the same volume, journals the transaction, and rolls back an interrupted pre-commit operation before normal app data is loaded.
- **Reason for divergence:** the user requires usable local recovery with protection against interrupted writes and preservation of the pre-restore state.
- **Technical reasoning:** a two-slot sequence journal survives a partially written journal update. The restore operation stages files before touching live paths, renames originals into a rollback area, commits only after all target replacements complete, and performs startup rollback when the latest journal remains in the applying state. Renderer preferences use the existing startup purge-and-restore path.
- **Compatibility impact:** the existing vault format and PIN derivation are unchanged. Restore is limited to the existing recovery allowlist; models, caches, diagnostics, installation files, and arbitrary external workspace paths remain outside the transaction. A snapshot from a different app version is blocked pending compatibility review.
- **Operational guard:** the renderer blocks restore while agent, shell, image, or video tasks are active. It flushes the current vault before requesting restore; the main process stops the engine and closes agent browsers before replacing data. No global filesystem lock is introduced.
- **Validation:** automated restore tests cover replacement, allowlist rejection, interrupted-transaction rollback, committed-transaction cleanup, and symlink rejection. Windows GUI/runtime testing is not claimed.
