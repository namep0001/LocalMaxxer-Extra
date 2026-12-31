# Upstream Synchronization and Review Procedure

## Canonical source
- Upstream repository: `https://github.com/LocalMaxxer/LocalMaxxer`
- Fork repository: `https://github.com/namep0001/LocalMaxxer-Extra`
- Canonical upstream branch: `main`
- Fork custom development branch: `development/phase-0-capability-audit` (may change when a milestone branch is selected)
- Upstream mirror branch in the fork: `upstream/main`
- Baseline manifest: `UPSTREAM_BASELINE.json`
- Deviation ledger: `UPSTREAM_DEVIATIONS.md`

## Update behavior
The desktop application's self-updater is intentionally disabled for now. This does not disable GitHub source monitoring or upstream repository synchronization.

The upstream monitor runs daily and on manual dispatch. It:
1. Fetches the latest official upstream `main`.
2. Mirrors that exact commit to the fork's `upstream/main` branch.
3. Reads the latest official GitHub release tag.
4. Compares upstream main against the recorded baseline.
5. Opens a GitHub issue when a new upstream revision needs review.

The monitor does **not** merge upstream into `main` or the custom development branch, overwrite custom code, publish a release, or install an app update. The mirror branch is a source snapshot for review.

## Required procedure for each upstream notification
1. Read `AGENTS.md`, `PROJECT_CHARTER.md`, `PROJECT_STATUS.md`, `UPSTREAM_BASELINE.json`, and the entire active section of `UPSTREAM_DEVIATIONS.md`.
2. Fetch and inspect upstream release notes, tag commit, current upstream main commit, and the full commit/file diff since the recorded baseline.
3. Identify changes that touch locally modified paths, APIs, dependencies, build scripts, packaging, data schemas, and security-sensitive behavior.
4. For **every active deviation**, inspect the upstream implementation and tests to determine whether it is:
   - unchanged/not fixed;
   - partially fixed;
   - fully fixed; or
   - replaced by a different upstream design that still needs compatibility adaptation.
5. Update the deviation ledger:
   - Not fixed: retain/reapply the minimal custom patch, update exact file paths and reasoning, and record the new upstream revision reviewed.
   - Partially fixed: retain only the residual custom delta and document the boundary.
   - Fully fixed: remove the local patch, verify the upstream implementation, then archive the complete entry under `docs/upstream-archive/YYYY-MM.md`.
6. Integrate upstream changes into a dedicated sync/integration branch. Resolve conflicts intentionally. Do not force-push custom work or overwrite the user's work.
7. Run simulation-first validation and available automated checks. Report anything that cannot be verified without the user's milestone test.
8. Only after the upstream revision has been reviewed and the sync branch is validated, update `UPSTREAM_BASELINE.json` to the newly accepted baseline. A detected revision is not an accepted baseline.
9. Update `PROJECT_STATUS.md` with the reviewed revision, findings, integration commit, validation, and remaining work.

## How to compare
Use Git history and full file diffs. Search both the upstream and fork for each affected symbol, configuration key, data schema, and behavior. A matching function name or release-note phrase is insufficient evidence of equivalence.

For each deviation, explicitly answer:
- Does upstream now implement the same user-visible behavior?
- Does it cover the same failure and edge cases?
- Are persistence, migration, permissions, and platform behavior equivalent?
- Does adopting upstream preserve LocalMaxxer-Extra's existing requirements?
- Can the local patch be removed without losing a requirement?

## Baseline manifest
The manifest is advanced only after review/integration, not merely because the monitor saw a newer commit. Preserve the previous values in the change history.

## Manual sync commands
When working locally, use the standard Git remote model:
```sh
git remote add upstream https://github.com/LocalMaxxer/LocalMaxxer.git
git fetch upstream --tags
git switch -c upstream-review/<release-or-date> upstream/main
# inspect and validate before integrating into a custom development branch
```

Do not run a blind `git merge upstream/main` or `git pull` on the custom development branch.
