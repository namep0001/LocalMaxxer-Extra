# ROADMAP.md — LocalMaxxer-Extra

This roadmap describes the planned development order. It is focused on extending LocalMaxxer with capabilities that are missing or insufficient for the user's intended workflows.

**Important:** Existing application features are not implementation tasks. Every item must first pass the capability gap analysis defined in `AGENTS.md` and `PROJECT_CHARTER.md`.

## Phase 0 — Project Foundation and Existing-Capability Audit

**Purpose:** Establish project documentation and understand what the application already does.

Tasks:
- Maintain the project instructions, charter, roadmap, and status documents.
- Audit existing application capabilities against the user's requirements.
- Record which requirements are already supported, partially supported, or missing.
- Identify relevant upstream implementations and update paths.
- Document the current build, test, packaging, and installation procedures.
- Establish a reproducible baseline build where practical.

**Completion criteria:** A reliable capability-gap inventory and documented repository baseline. Do not reimplement features that already work.

## Phase 1 — Upstream Compatibility and Future Maintenance

**Priority: Very high.**

**Purpose:** Keep the fork maintainable and able to benefit from upstream LocalMaxxer development.

Tasks:
- Monitor upstream releases and relevant commits.
- Identify upstream changes that affect custom modifications.
- Evaluate upstream implementations of capabilities needed by this fork.
- Adopt suitable upstream improvements.
- Replace inferior custom implementations with better upstream solutions when practical.
- Keep custom features modular and minimize divergence.
- Establish a safe process for synchronizing upstream changes.
- Resolve conflicts without losing user-specific functionality.
- Maintain fork-specific configuration, identity, and update behavior where required.
- Verify builds and affected functionality after synchronization.

**Completion criteria:** A documented, repeatable upstream synchronization process that preserves custom work and allows suitable upstream improvements to be adopted safely.

## Phase 2 — Persistent Intelligence and Memory

**Priority: Critical.**

**Purpose:** Preserve useful context, project knowledge, decisions, and task progress across conversations and application restarts.

Required capabilities:
- **Chat memory compression:** Compress older conversation history into structured, useful memory so the active context does not fill unnecessarily.
- **Memory retrieval:** Retrieve relevant compressed memory and supply it to the model when needed.
- **Selective memory deletion:** Allow the user to inspect and easily delete individual memories or selected memory sections.
- **Conversation memory:** Preserve useful context from previous conversations.
- **Project-specific memory:** Maintain separate memory and knowledge for individual projects.
- **Project history:** Track project activity, implementation history, and progress.
- **Decision tracking:** Preserve important decisions, technical choices, and their rationale.
- **Long-running task management:** Maintain tasks that span multiple conversations or sessions.
- **Task checkpoints:** Save execution state and progress at useful intervals.
- **Interrupted-task recovery:** Recover and resume unfinished work after interruption or application restart.
- **Task continuity:** Track completed steps, pending steps, relevant artifacts, and the next action.

Memory must be useful, editable, user-controllable, and independent of the model's active context window.

**Completion criteria:** The assistant can retrieve relevant conversation and project memories, track decisions and history, and reliably resume supported interrupted tasks. Users can inspect and selectively delete stored memory.

## Phase 3 — Professional Autonomous Agent Mode

**Priority: Critical.**

**Purpose:** Enable serious, professional execution of complex tasks rather than merely generating answers or isolated commands.

Introduce a dedicated **Professional Work Mode**, extending existing agent functionality where needed.

For complex tasks, the agent should use an adaptive workflow:

1. **Understand:** Analyze the request, desired outcome, requirements, and constraints.
2. **Research:** Search the web, documentation, repositories, and other relevant sources.
3. **Gather evidence:** Collect data, specifications, examples, and references.
4. **Plan:** Develop a practical execution strategy.
5. **Estimate:** Evaluate resources, tools, time, storage, hardware, dependencies, and complexity.
6. **Evaluate feasibility:** Identify what is achievable, risks, and limitations.
7. **Optimize:** Compare approaches and select an efficient, practical solution.
8. **Prototype:** Create a proof of concept or initial implementation when appropriate.
9. **Produce:** Create the primary deliverable.
10. **Inspect:** Examine the work for quality, correctness, and completeness.
11. **Test:** Run relevant tests and verify actual behavior.
12. **Evaluate:** Compare results against the original requirements.
13. **Improve:** Correct, refine, enhance, or expand the result.
14. **Reconsider:** If the approach is fundamentally unsuitable, explain why and replace it with a better approach.
15. **Finalize:** Document and present the completed deliverable, evidence, and limitations.

The workflow must be adaptive. Simple requests should not be burdened with unnecessary stages.

The agent should preserve task progress and supporting evidence throughout long-running work. It must distinguish verified results from assumptions and untested output.

**Completion criteria:** Complex tasks can be researched, planned, estimated, executed, inspected, tested, improved, and delivered with traceable progress and honest results.

## Phase 4 — Universal Agent and Tool Ecosystem

**Priority: Very high.**

**Purpose:** Extend the existing agent/tool infrastructure so the assistant can find, create, configure, and improve the tools needed for its work.

Required capabilities where not already adequately supported:
- Tool calling and execution.
- Tool discovery.
- Tool installation and configuration.
- Tool creation: the AI can develop new tools when needed.
- Tool tuning: improve tool parameters, schemas, configurations, and execution strategies.
- Tool testing and verification.
- Tool documentation.
- Tool compatibility management.
- MCP integration where useful.
- Plugin and Skill integration where useful.
- Task-based tool selection.
- Error handling, retries, and recovery.
- Permission controls for sensitive operations.

The assistant should recognize when it lacks a capability, search for an existing solution, install or configure it when authorized, and create a custom tool only when appropriate.

**Completion criteria:** The agent can discover and select suitable tools, create missing tools, tune them, and verify their operation.

## Phase 5 — Creative and Development Integrations

**Priority: High.**

**Purpose:** Enable practical work inside professional creative applications and game-development environments.

Target integrations:

### Blender
- 3D modeling.
- Scene and object manipulation.
- Materials and textures.
- Lighting and rendering.
- Animation.
- Scripting and project operations.

### Photoshop
- Image editing.
- Layers and masks.
- Compositing.
- Filters and transformations.
- Repetitive workflow automation.

### Unity
- Scene manipulation.
- GameObjects and Prefabs.
- C# scripts.
- Asset management.
- Project operations and testing.

### Unreal Engine
- Blueprints.
- Materials.
- Assets.
- Animation.
- Project development and automation.

### Godot
- Nodes and scenes.
- Scripts.
- Resources.
- Project operations and testing.

Prefer native APIs, application scripting, dedicated integrations, and MCP servers over unreliable mouse-only automation.

The assistant should modify real project files and inspect or test the resulting work.

Implement only integrations or capabilities that are missing or insufficient in the existing application.

**Completion criteria:** The assistant can perform useful, verifiable operations in the supported applications.

## Phase 6 — Multimodal Capabilities

**Priority: High.**

**Purpose:** Fill gaps in the existing multimedia and document workflows.

Target capabilities:
- Image understanding and analysis.
- Image generation.
- Image editing and transformation.
- Music generation.
- Audio processing.
- Speech recognition.
- Text-to-speech.
- Audio analysis.
- Word document generation.
- Excel spreadsheet generation.
- PowerPoint presentation generation.
- PDF analysis and processing.
- Research articles and structured writing.
- Optional video understanding through frame extraction or compatible vision models.

Use specialized models and applications when they provide better results.

Respect the fixed hardware limits. Avoid loading multiple heavy models simultaneously when doing so would exceed available resources. Prefer sequential model loading, offloading, quantization, and other resource-aware strategies.

**Completion criteria:** The assistant can create, analyze, and deliver supported multimedia and document outputs through its graphical interface within practical hardware limits.

## Prioritization and Scope Rules

- Phase order expresses project priority, not a requirement to finish every item in a phase before doing useful work elsewhere.
- The user may explicitly reprioritize tasks.
- A concrete user request may be implemented earlier when appropriate.
- Upstream compatibility remains a high priority throughout all phases, not only Phase 1.
- Do not schedule or implement capabilities that the existing application already provides adequately.
- Do not treat core inference-engine redesign as a roadmap objective. Fix engine bugs or performance issues only when they block requested work and a sound solution exists.
- Every milestone must have observable completion criteria and relevant tests.


## Infrastructure Milestone — Diagnostics and Recovery

This work supports every later feature phase and runs alongside the roadmap phases.

1. **Diagnostic foundation:** opt-in structured logs, redaction, rotation, export and Settings controls.
2. **Operation tracing:** correlation IDs across engine requests, tool calls, agents, downloads, and persistence.
3. **Backup foundation:** versioned manifests, atomic snapshots, checksums and bounded retention.
4. **Recovery workflows:** restore preview, safe rollback, interrupted-write recovery and fixture-based validation.
5. **Milestone evidence:** automated CI, deterministic simulation reports and a user-facing diagnostic export package.

Do not mark the infrastructure milestone complete until automated tests cover the logger and backup/recovery paths, and the app build passes CI.
