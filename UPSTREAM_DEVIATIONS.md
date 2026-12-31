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
