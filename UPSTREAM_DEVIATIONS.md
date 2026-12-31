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

_No application-code deviations have been approved or recorded yet._

Documentation, project workflow, and repository maintenance rules are maintained separately from application behavior. The temporary self-update disablement is recorded in `PROJECT_STATUS.md` and is a fork configuration choice, not an upstream code patch.

## Review discipline
1. Search the full ledger before creating a new entry; update an existing entry if it is the same defect.
2. Record the entry in the same commit as the custom implementation, or before it if the implementation spans multiple commits.
3. Re-review every active entry whenever upstream `main` advances and whenever a new official release is published.
4. Compare source code and tests, not release-note wording alone.
5. If upstream fully fixes the issue, remove the custom patch and archive the entry with evidence. Do not keep redundant forkside code.
6. If upstream has not fixed it, port the smallest compatible patch to the new source and update paths, line references, reasoning, and validation.
7. If upstream partially fixes it, reduce the custom patch to the remaining delta and mark it PARTIALLY RESOLVED.
8. Never mark an entry archived until the custom code has actually been removed/replaced and the result has been checked.
