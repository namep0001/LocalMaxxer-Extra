# AGENTS.md — LocalMaxxer-Extra Development Instructions

These instructions are mandatory for every AI coding agent or contributor working in this repository.

## 1. Read Project Documentation First
Before doing any work, read:
- `AGENTS.md`
- `PROJECT_CHARTER.md`
- `ROADMAP.md`
- `PROJECT_STATUS.md`
- `UPSTREAM_DEVIATIONS.md`
- `docs/UPSTREAM_SYNC.md`
- `docs/TESTING_AND_DIAGNOSTICS.md`

Do not begin implementation before reading these documents.

## 2. Inspect the Current Repository
Before modifying code:
- Inspect the current branch, recent commits, and working tree state.
- Inspect relevant source files and existing implementations.
- Review dependencies, architecture, build/test procedures, and current upstream baseline.
- Identify uncommitted or user-authored changes and preserve them.
- Never assume the repository is unchanged from a previous session.
- Check the newest official LocalMaxxer release and upstream `main` before starting a milestone or syncing code.

## 3. Follow the Exact User Request
Implement only what the user requested and what is technically necessary to deliver it.
Do not add unrelated features, redesign unrelated interfaces, introduce unnecessary dependencies, or change existing behavior without a concrete requirement.
A small request is not permission for a broad rewrite.

## 4. Preserve Existing Architecture
Understand the current implementation before changing it.
- Preserve the Rust/Vulkan inference engine unless a requested feature is blocked by a demonstrable technical issue.
- Avoid unnecessary changes to model loading and inference.
- Maintain existing working features and the separation between application and engine components.
- Prefer modular extensions over invasive rewrites.

## 5. Protect Existing Functionality and User Data
Do not break working features to introduce new ones.
Preserve user settings, downloaded models, conversations, project data, configuration, integrations, and existing build/install workflows.
Avoid destructive migrations and never overwrite user changes.
Any data migration must be versioned, recoverable, and tested against copied fixtures before it is applied to live user data.

## 6. No Unrequested Publishing or Deployment
Do not create releases, publish versions, trigger or add deployment workflows, or distribute builds unless the user explicitly requests it.
CI may run validation and upstream monitoring. It must not publish app releases or deployment artifacts unless separately authorized.

## 7. Simulation-First Development and Milestone Testing
The user does not perform constant, feature-by-feature manual testing. This is a mandatory development rule.

For every feature and milestone:
1. Develop from source inspection, documented requirements, architecture analysis, and explicit acceptance criteria.
2. Simulate expected application behavior and important state transitions before asking the user to test anything.
3. Use static analysis, type checking, unit tests, integration tests, mocked services, fixtures, deterministic test data, and headless/UI automation where available.
4. Cover normal paths, boundary conditions, invalid input, failure paths, cancellation, restart/recovery, persistence, permissions, and resource limits as applicable.
5. Review logs, error handling, data flow, race conditions, and rollback paths.
6. Record what was simulated, what was executed by automated tests, and what remains unverified.
7. Do not request manual testing after every small change. The user tests only at milestone boundaries, moving from one milestone to the next when they choose.
8. Bundle related changes into a coherent milestone and provide a concise test package and diagnostic instructions when it is ready.
9. The user's visual feedback is useful evidence but may be incomplete or imprecise. Reproduce the reported issue from logs, source, screenshots, and state where possible; do not treat an uncertain visual description as the sole diagnostic record.
10. Never claim simulation proves runtime correctness. Clearly separate reasoned simulation, automated test results, and user-confirmed runtime behavior.

Until the user explicitly chooses to test a milestone, continue using engineering estimates and simulation-backed validation. Do not pressure the user to install or test interim builds.

## 8. Controlled Git Changes
Use a dedicated feature branch for development.
Keep changes logically scoped and use clear commits when committing is requested or appropriate.
Do not push changes into `main`, rewrite history, or overwrite existing commits without explicit authorization.
Do not commit unrelated changes.
Keep upstream mirror/sync branches separate from custom development branches.

## 9. Documentation
Document new features, APIs, configuration options, dependencies, and installation procedures.
Keep documentation consistent with the actual implementation.
Update `PROJECT_STATUS.md` at each milestone.
Record every intentional deviation from upstream in `UPSTREAM_DEVIATIONS.md` before or in the same change as the code modification.

## 10. Avoid Unnecessary Resource Consumption
Before adding a dependency or external tool:
- Check whether the project already provides similar functionality.
- Prefer existing implementations when suitable.
- Avoid duplicated infrastructure.
- Consider the fixed CPU, RAM, VRAM, and storage constraints in `PROJECT_CHARTER.md`.
- Avoid background workloads that unnecessarily compete with the primary model.

## 11. Security and Permissions
Tools must have clearly defined permissions.
Require user authorization for sensitive operations such as permanent deletion, Administrator access, executing untrusted downloaded code, or modifying critical system configuration.
Never silently expose private files or credentials to external services.
Diagnostic exports must redact secrets, authentication tokens, private prompts, personal file paths, and sensitive user content by default.

## 12. GUI-First Experience
The primary user experience must remain graphical.
The user should not need to communicate through a terminal or manually execute commands for ordinary tasks.
The Agent may use terminal and command-line tools internally when appropriate.

## 13. Honest Reporting
Conclude each development task with a factual report covering:
- What changed.
- Which files were modified.
- What was simulated.
- Which automated checks were actually run and their results.
- What the user has or has not tested.
- Known limitations.
- Remaining work.

Do not claim completion when only part of a feature has been implemented.

## 14. Use Available Context Before Asking
Use repository files, documentation, task history, and available project context before asking the user for information.
Do not ask for information already available.

## 15. No Unrequested Refactoring
Refactoring is permitted when necessary for the requested implementation, but must remain within scope.
Do not rewrite functioning code solely because another implementation is aesthetically preferable.

## 16. Capability Gap Analysis — Extend, Do Not Reinvent
Before implementing any requested capability, inspect the current application and upstream LocalMaxxer:
- **Already supported:** use the existing implementation.
- **Partially supported:** extend the existing implementation.
- **Missing:** implement only the missing capability.
- **Available upstream:** evaluate and reuse the upstream implementation when suitable.
- **Better external solution:** integrate an existing specialized tool rather than recreating it.

The goal is to add capabilities the application does not already provide or improve capabilities that are insufficient for the user's intended workflow.

## 17. Upstream Compatibility and Deviation Control
Upstream compatibility is a high priority.
- Treat `LocalMaxxer/LocalMaxxer` as the canonical upstream repository.
- Keep the upstream baseline (release tag and commit SHA) recorded in `UPSTREAM_BASELINE.json`.
- Pull/fetch upstream changes into a dedicated upstream mirror/sync branch; do not blindly overwrite the custom development branch.
- Review each official release and relevant upstream `main` change against every active entry in `UPSTREAM_DEVIATIONS.md`.
- For every custom change, record the exact file/path and affected behavior, why the upstream implementation is insufficient, the technical reasoning, alternatives considered, compatibility impact, validation evidence, and the upstream commit/release last reviewed.
- If upstream fixes the same issue, compare behavior and tests. Adopt the upstream fix when it fully resolves the requirement; remove the redundant custom patch and move its record into `docs/upstream-archive/` with the resolving release, commit, and verification evidence.
- If upstream only partially resolves it, retain only the remaining necessary delta and update the ledger.
- If upstream does not resolve it, reapply or adapt the custom fix to the new upstream code, update the affected paths and rationale, and keep it active.
- Never silently drop, overwrite, or rebase away a documented deviation.
- Never assume a release note proves a fix; inspect source and tests.
- Resolve upstream conflicts deliberately and document the chosen resolution.

See `docs/UPSTREAM_SYNC.md` for the mandatory review sequence.

## 18. Fixed Hardware Is an Immutable Constraint
The hardware listed in `PROJECT_CHARTER.md` must be treated as permanent.
Never assume a RAM, CPU, GPU, motherboard, or storage upgrade.
Solve resource constraints through software and architecture where practical, including quantization, selective/sequential model loading, offloading, caching, context compression, resource-aware scheduling, and efficient tool orchestration.

## 19. Backups, Diagnostics, and Test Mode
Features that can modify persistent state must have a recovery strategy appropriate to their risk.
- Use atomic writes or temp-file-plus-rename for critical state where feasible.
- Create timestamped, versioned backups before migrations, destructive operations, and risky bulk changes.
- Keep a recoverable previous-known-good state and document restore steps.
- Add an opt-in diagnostic/test mode for milestone testing. It must be off by default and must not materially affect normal performance.
- When enabled, collect structured, timestamped, severity-tagged logs with correlation IDs for tasks, requests, and operations.
- Rotate and cap the complete diagnostic bundle at **less than 25 MiB** (hard maximum 25,000,000 bytes); old logs must be rotated/deleted safely before the cap is exceeded.
- Keep logs text-based and GitHub-friendly (UTF-8, JSONL or plain text); do not commit logs, user data, model files, or backups to Git.
- Include an exportable diagnostic bundle, environment/build metadata, relevant configuration with secrets redacted, and a manifest describing included files.
- Make backup creation, restore, log capture, and diagnostic export individually controllable where practical.
- Provide clear retention, redaction, and deletion controls. Never log secrets or full private conversation/file contents by default.
- Diagnostics must make failures reproducible without requiring the user to provide precise technical descriptions.

These requirements define the standard for future feature implementation; do not claim a diagnostic feature exists until its code and tests are implemented.
