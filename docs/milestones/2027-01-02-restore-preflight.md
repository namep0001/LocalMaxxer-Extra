# Restore Preflight Milestone — 2027-01-02

## Delivered
- Read-only backup preview action in Settings.
- Re-verification of snapshot files using SHA-256 before preview.
- Recovery allowlist enforcement; duplicate and unsafe paths rejected.
- Component-by-component `lstat` checks to reject symlinks in any path component.
- Encrypted vault/lock pair consistency validation.
- Renderer localStorage snapshot JSON validation, including rejection of secure vault keys.
- App-version, vault/PIN, renderer-preference, and chat-fallback warnings.
- Preview remains non-destructive; no restore operation is exposed.

## Automated validation
GitHub Actions run [53204942409](https://github.com/namep0001/LocalMaxxer-Extra/actions/runs/53204942409) passed:
- dependency installation;
- main and renderer TypeScript typecheck;
- main and renderer build;
- 13 unit tests, 0 failures.

New regression cases cover:
- valid preview with encrypted vault pair and renderer preferences;
- a manifest path outside the recovery allowlist;
- an incomplete encrypted vault pair;
- symlinked parent-directory traversal.

## Deliberately deferred
Restore is still disabled. The next implementation must include:
1. a fresh pre-restore safety snapshot;
2. a durable transaction journal written before replacing live files;
3. staging and verification of all replacement data;
4. atomic per-file/directory replacement with a rollback copy;
5. startup recovery that detects incomplete transactions and rolls back;
6. exact replacement semantics for renderer preferences;
7. vault/lock pair handling followed by app relaunch so in-memory vault keys are discarded;
8. fault-injection tests for process interruption, missing files, permission failures, and disk exhaustion.

No Windows GUI/runtime test has been claimed. User testing remains deferred to a complete milestone.
