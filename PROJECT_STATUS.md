# PROJECT_STATUS.md — LocalMaxxer-Extra

## Current Project State

**Repository:** https://github.com/namep0001/LocalMaxxer-Extra  
**Default branch:** `main`  
**Upstream baseline:** `e8f3840cabc71c52185e817070ef6dfb2c8b302d`  
**Active development branch:** `development/phase-0-capability-audit`  
**Project stage:** Foundation documentation established; source-level capability audit recorded; runtime baseline build pending.

## Confirmed Project Constraints

- Personal fork; extend existing LocalMaxxer functionality instead of rebuilding it.
- Keep upstream compatibility and maintainability as high priorities.
- Fixed hardware is immutable as documented in `PROJECT_CHARTER.md`.
- Core inference-engine work is not a primary priority.
- GUI-first user experience.
- No unrequested releases, deployments, publishing, or changes to `main`.

## Development Priority Order

0. Project foundation and existing-capability audit.
1. Upstream compatibility and future maintenance.
2. Persistent intelligence and memory.
3. Professional autonomous agent mode.
4. Universal agent and tool ecosystem.
5. Creative and development integrations.
6. Multimodal capabilities.

## Audit Results

The source-level audit is documented in `CAPABILITY_AUDIT.md`.

Key findings:
- Existing chat persistence, per-chat context compaction, encrypted vault support, built-in agent tools, browser research, Skills, MaxxBot scheduling, PC control, and several media/document workflows already exist.
- Cross-conversation memory retrieval, first-class project memory/history, granular memory management, and proven durable task checkpoint/recovery are not established by the inspected implementation.
- Dynamic tool/MCP discovery and lifecycle management are not established in inspected source paths.
- Creative-app integrations for Blender, Photoshop, Unity, Unreal Engine, and Godot were not identified in inspected paths.
- The updater currently targets `LocalMaxxer/LocalMaxxer` through the package's `updateRepo` setting.

## Build and Test Baseline

Identified commands:
- `cd app && npm ci && npm run typecheck`
- `cd app && npm run build`
- `cd engine && cargo check`
- `cd engine && cargo test`
- Windows package procedure: `powershell -ep bypass -file scripts\\package-windows.ps1` after installing Rust, Node.js and Vulkan SDK.

**Status:** These commands have not been executed in this remote repository inspection session. No runtime test or build result is claimed. A local baseline run on the user's Windows machine remains necessary before source modifications.

## Pending Work

- [x] Read all project instructions and planning documents.
- [x] Inspect repository branch state and compare against upstream.
- [x] Inspect major application and engine source paths.
- [x] Record initial capability gap findings.
- [ ] Trace task persistence, MaxxBot run storage, and restart recovery in detail.
- [ ] Verify a clean baseline build and tests on the target Windows environment.
- [ ] Decide fork product identity and release/update channel before changing packaging/update metadata.
- [ ] Design the first persistent-memory milestone using existing chat and vault storage.

## Change Log

### 2027-01-01 — Foundation and initial capability audit
- Established project charter, roadmap, and contributor instructions.
- Confirmed the fork's main baseline matches upstream main at the inspected SHA.
- Recorded existing source-level capabilities and likely gaps in `CAPABILITY_AUDIT.md`.
- No application source code or runtime behavior changed.
- No builds or runtime tests were executed.
