# Capability Gap Audit — LocalMaxxer-Extra

**Audit baseline:** `e8f3840cabc71c52185e817070ef6dfb2c8b302d`  
**Upstream baseline:** `LocalMaxxer/LocalMaxxer@e8f3840cabc71c52185e817070ef6dfb2c8b302d`  
**Audit type:** Repository and source inspection. Runtime behavior and build output have not yet been independently verified.

This audit records existing implementations before any feature work. “Present” means a corresponding implementation was located in source; it does not imply every edge case has been tested.

## 1. Architecture and build baseline

| Area | Existing implementation |
|---|---|
| Desktop application | Electron application with TypeScript main-process and renderer code under `app/src/main` and `app/src/renderer`. |
| Inference engine | Separate Rust engine under `engine`, using Vulkan through the existing `ash` dependency. |
| Renderer | Modular TypeScript files; the chat renderer is currently a large module (`chat.ts`). |
| Persistent app data | Electron user-data directory; settings in `settings.json`; chats in `chats.json` with backup handling; secure vault support. |
| Skills | Skill files stored under the user-data directory and loaded into chat/bot workflows. |
| Packaging | Windows PowerShell, Linux shell, and macOS packaging scripts. |
| Release automation | A GitHub Actions workflow triggered by a published release or manual workflow dispatch. No deployment or release was triggered during this audit. |

### Build and test commands identified

- App TypeScript build: `npm run build` from `app`.
- App type check: `npm run typecheck` from `app`.
- Rust engine checks: Cargo manifest is present at `engine/Cargo.toml`; `cargo check` and `cargo test` are the natural baseline checks, subject to the Vulkan/build prerequisites.
- Windows packaging instructions in the upstream README require Rust, Node.js, and the Vulkan SDK, then run `powershell -ep bypass -file scripts\\package-windows.ps1` from the repository root.

The repository's app package currently defines build and typecheck scripts, but no app test script. The baseline build and tests remain unexecuted in this audit environment.

## 2. Capability inventory

| User requirement | Existing source evidence | Assessment | Development implication |
|---|---|---|---|
| Local model inference | Rust engine, model management, hardware detection, download and quantization code | Present | Preserve; do not rebuild inference. |
| Agent tool calling | `engine/src/tools.rs`, renderer agent flow, tool execution in main process | Present | Extend only specific missing tool lifecycle capabilities. |
| File operations | Engine tool definitions include read, write, edit, and find | Present | Reuse existing tools. |
| Shell and background commands | Engine tool schema includes shell/background task operations; task panel exposes running work | Present, persistence needs verification | Inspect process/task recovery before adding long-running task infrastructure. |
| Browser and web research | Agent browser, search engine selection, browser UI and source-aware workflow | Present | Improve only research workflow gaps, not browser/search from scratch. |
| PC control | PC Maxxer overlay and related tool path | Present | Reuse existing control integration. |
| Skills | Import, list, edit, remove, select and load skills in chats and bots | Present | MCP/plugin/tool discovery is a separate gap; skills themselves should not be duplicated. |
| Scheduled agents | MaxxBot, job schedules, cycles, run configuration | Present | Inspect run history, restart recovery and checkpoint semantics before extending. |
| Conversation history | Chat objects persisted through `store.ts` to `chats.json`; backup file handling exists | Present | Retain compatibility and migrate safely if schema changes. |
| Context compression | `compact.ts` implements digesting, summarization, trimming and continuation; `chat.ts` stores summary fields on the chat | Partially present | Improve quality and persistence/retrieval across chats; do not replace existing compaction blindly. |
| Encrypted local data | Vault and lock workflow exist; secure chat/job data can be stored through vault APIs | Present | Preserve vault semantics for any new memory records. |
| Cross-conversation memory retrieval | No dedicated memory index/store/retrieval layer was identified in inspected renderer/store/main paths | Missing in inspected implementation | High-priority new capability. |
| Selective memory inspection/deletion | Chats can be managed, skills can be removed, vault can be managed; no granular memory-item manager identified | Missing for requested memory model | Build an explicit memory UI and item-level deletion after storage design. |
| Project-specific memory and project history | Chats can carry a folder/workspace; no first-class project entity, memory scope, or decision history identified | Missing/partial | Add a project layer only if it is not already represented elsewhere in the full UI flow. |
| Task checkpoints and interrupted-task recovery | Panel tracks live task state; bots/jobs persist scheduling configuration and runs are represented in UI | Partial; recovery not established | Add durable task records/checkpoints only after tracing all task and bot persistence paths. |
| Professional work mode | Agent, plan UI, tool activity display, research controls and continuation/compaction mechanisms exist | Partial | Build an adaptive orchestration layer that uses current agent and tool mechanisms. |
| Tool discovery/installation/configuration | Existing fixed tool schema, Skills import, model/tool settings | Partial | Dynamic tool registry, capability discovery and safe install/configure lifecycle are not established by inspected sources. |
| MCP ecosystem | No MCP client/registry implementation identified in inspected source | Missing in inspected paths | Evaluate mature MCP libraries and compatibility before implementation. |
| Image understanding/generation | README and engine include image/media paths; renderer has image workflows | Present in some form; exact quality/scope needs functional tests | Audit individual image tasks before adding anything. |
| Audio and speech | Whisper and TTS modules and voice UI exist | Present | Test current capabilities; avoid duplicate speech pipelines. |
| Video creation/processing | Dedicated video renderer, main-process module and engine video support | Present | Reuse. |
| Documents and PDFs | Document tools and PDF processing modules; engine read tool lists DOCX/XLSX/PPTX/PDF | Present in some form | Test generation/editing requirements separately; do not assume every office workflow is complete. |
| Blender / Photoshop / Unity / Unreal / Godot integration | No dedicated application connectors identified in inspected source paths | Missing in inspected paths | Evaluate APIs, scripting and existing MCP servers per application. |

## 3. Important implementation findings

### Conversation memory already has a foundation

- Chat history is stored in the app's secure store abstraction and written to the user-data `chats.json` file, with a backup path.
- The app can compact an individual conversation into a summary, retain selected recent messages, and persist the summary as part of that chat.
- This is useful context-window management. It does not by itself provide searchable, reusable memories shared across conversations or projects.
- New memory storage must preserve compatibility with existing chats and the encrypted-vault path.

### Agent execution already has substantial infrastructure

- The Rust engine defines a fixed tool set, including file operations, shell, browser, ask, and video operations.
- Electron main-process code handles tool execution and app-specific services.
- The UI displays agent steps and active tasks.
- MaxxBot supports scheduled bots and chained cycles.
- The next audit pass must trace how completed and interrupted task state is serialized, not assume that a visible task card is a durable checkpoint.

### Fork identity and update channel need an explicit decision

The app package currently declares:
- `productName: LocalMaxxer`
- `updateRepo: LocalMaxxer/LocalMaxxer`

The updater reads `updateRepo` from the packaged app's `package.json` and checks that repository's latest GitHub release. Therefore, a fork-specific release channel would require an intentional configuration change. Changing the product name also affects user-data paths and install/update behavior, so it must not be changed casually or without a migration plan.

## 4. Initial priority gap list

1. **Persistent memory service:** cross-chat retrieval, project scoping, item-level editing/deletion, provenance and safe storage.
2. **Durable task state:** checkpoints, restart recovery and resumable execution, integrated with current agent and MaxxBot flows.
3. **Project model:** project identity, project memory, decisions, history and linked tasks, without confusing a working folder with a complete project record.
4. **Professional Work Mode:** orchestration and quality gates built on existing agent, browser, tools and task UI.
5. **Dynamic tool ecosystem:** discovery and lifecycle management for external tools/MCP/plugins, while retaining existing built-in tools and Skills.
6. **Creative application integrations:** evaluate each target app's supported automation API and available integrations before writing custom connectors.

These are audit findings and candidate milestones, not authorization for a broad rewrite. Each milestone still requires a scoped design and compatibility review.

## 5. Upstream compatibility baseline

At the time of inspection, the fork's `main` commit and upstream `main` point to the same commit SHA. The documentation branch is a single documentation-only commit ahead of that baseline. This is a clean starting point for future upstream synchronization.

The package's updater currently targets upstream releases. The repository's own release workflow is separate and does not automatically change the updater target.

## 6. Not yet verified

- Clean Windows build on the user's exact machine.
- Runtime behavior of every feature listed as present.
- Whether task and bot run records survive application termination and restart.
- Exact deletion/retention behavior for chat attachments and cached tool output.
- Full app test coverage; no test script was found in `app/package.json`.
- Functional completeness of each multimodal workflow and each target creative application.

