# AGENTS.md — LocalMaxxer-Extra Development Instructions

These instructions are mandatory for every AI coding agent or contributor working in this repository.

## 1. Read Project Documentation First
Before doing any work, read:
- `AGENTS.md`
- `PROJECT_CHARTER.md`
- `ROADMAP.md`
- `PROJECT_STATUS.md`

Do not begin implementation before reading these documents.

## 2. Inspect the Current Repository
Before modifying code:
- Inspect the current branch and recent commits.
- Inspect the relevant source files and existing implementations.
- Review dependencies, architecture, and build/test procedures.
- Identify uncommitted or user-authored changes and preserve them.
- Never assume the repository is unchanged from a previous session.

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

## 6. No Unrequested Publishing or Deployment
Do not create releases, publish versions, trigger or add deployment workflows, change publishing configuration, or distribute builds unless the user explicitly requests it.

## 7. Testing Is Mandatory
After implementation, run relevant tests and builds where possible, check compilation errors, and verify affected functionality.
Report what was actually tested.
Never claim a feature works if it has not been tested. Distinguish passed, failed, and unexecuted tests.

## 8. Controlled Git Changes
Use a dedicated feature branch for development.
Keep changes logically scoped and use clear commits when committing is requested or appropriate.
Do not push changes into `main`, rewrite history, or overwrite existing commits without explicit authorization.
Do not commit unrelated changes.

## 9. Documentation
Document new features, APIs, configuration options, dependencies, and installation procedures.
Keep documentation consistent with the actual implementation.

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

## 12. GUI-First Experience
The primary user experience must remain graphical.
The user should not need to communicate through a terminal or manually execute commands for ordinary tasks.
The Agent may use terminal and command-line tools internally when appropriate.

## 13. Honest Reporting
Conclude each development task with a factual report covering:
- What changed.
- Which files were modified.
- What was tested.
- Build/test status.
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

## 17. Upstream Compatibility Is a High Priority
Before and during development, check relevant upstream changes when they may affect the requested work.
Keep custom changes modular and minimize divergence.
When upstream implements a needed feature or provides a better implementation, evaluate adopting it and replacing inferior custom code where appropriate.
Do not blindly merge upstream changes; inspect conflicts and preserve the user's custom work.

## 18. Fixed Hardware Is an Immutable Constraint
The hardware listed in `PROJECT_CHARTER.md` must be treated as permanent.
Never assume a RAM, CPU, GPU, motherboard, or storage upgrade.
Solve resource constraints through software and architecture where practical, including quantization, selective/sequential model loading, offloading, caching, context compression, resource-aware scheduling, and efficient tool orchestration.
