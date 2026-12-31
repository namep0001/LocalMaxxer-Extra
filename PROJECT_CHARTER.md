# PROJECT_CHARTER.md — LocalMaxxer-Extra

## 1. Project Identity
**Project:** LocalMaxxer-Extra  
**Repository:** https://github.com/namep0001/LocalMaxxer-Extra  
**Canonical upstream:** https://github.com/LocalMaxxer/LocalMaxxer  
**Type:** Personal fork and extension of LocalMaxxer

LocalMaxxer-Extra is a personal extension of the existing LocalMaxxer application. Its purpose is to add capabilities the upstream application does not provide, or improve capabilities that are insufficient for the user's intended workflows.

The repository name is LocalMaxxer-Extra. Keep the app's internal product identity and install/data paths unchanged unless a separate milestone explicitly plans and validates those migrations.

## 2. Development Philosophy
**Extend the existing application. Do not reinvent its working capabilities.**

The project must inspect current source, reuse existing features, monitor upstream, adopt suitable upstream fixes, keep custom changes modular, and implement only genuinely missing capabilities or required improvements.

Every requested feature must undergo a capability gap analysis:
- **Already Supported:** use the existing implementation.
- **Partially Supported:** extend the existing implementation.
- **Missing:** implement only the missing capability.
- **Available Upstream:** evaluate and reuse the upstream implementation.
- **Better External Solution:** integrate a suitable specialized tool instead of reinventing it.

## 3. Overall Product Objective
The final application should provide a powerful, personal, local-first, multimodal AI assistant capable of understanding instructions, reasoning, planning, using tools, controlling software, creating content, and completing complex tasks.

Existing LocalMaxxer capabilities remain part of the product. They are not automatically development tasks or candidates for reimplementation.

## 4. Development Priorities
The detailed phase order and scope are defined in `ROADMAP.md`:
1. Project foundation and existing-capability audit.
2. Upstream compatibility and future maintenance.
3. Persistent intelligence and memory.
4. Professional autonomous agent mode.
5. Universal agent and tool ecosystem.
6. Creative and development integrations.
7. Multimodal capabilities.

## 5. Fixed Hardware Baseline
**This hardware configuration is permanent and must be treated as an immutable project constraint.**

| Component | Fixed specification |
|---|---|
| Operating System | Windows 10 Enterprise 64-bit (10.0.19045) |
| Motherboard / System | MSI MS-7D48 |
| CPU | Intel Core i5-12400F, 6 cores / 12 logical processors |
| GPU | NVIDIA GeForce RTX 4060, 8GB VRAM |
| System RAM | 16GB DDR4-2666 |
| HDD | Seagate ST2000DM001-1ER164 — 2TB |
| SSD 1 | Samsung 850 EVO — 250GB |
| SSD 2 | SKHynix_HFS256GEJ4X112N — 256GB |
| Windows installation | SKHynix 256GB SSD |

Never assume or plan for RAM, GPU, CPU, motherboard, or storage upgrades. Solve resource constraints through software and architecture: quantization, workload distribution, selective/sequential model loading, offloading, compression, disk-backed caching, resource-aware scheduling, smaller specialist models, and efficient tool orchestration.

## 6. Core AI Engine Policy
Core inference-engine development is not a primary project priority. Preserve the existing Rust/Vulkan engine and its working performance.

Modify the engine only when a requested capability is blocked by a demonstrable bug or technical limitation, or when a measured performance problem prevents practical implementation and no better application-layer solution exists. Do not redesign the inference engine without a concrete requirement.

## 7. Upstream Compatibility Contract
- Canonical upstream: `LocalMaxxer/LocalMaxxer`.
- Keep a recorded upstream release tag and commit SHA in `UPSTREAM_BASELINE.json`.
- Fetch new upstream changes into a dedicated mirror/sync branch before integrating them into custom development.
- Review every new official release and relevant upstream main-branch change against every active custom deviation.
- Every divergence must be documented in `UPSTREAM_DEVIATIONS.md`, including affected paths, behavior, reason, technical evidence, alternatives, and last-reviewed upstream revision.
- When upstream fixes a deviation, verify the implementation and tests, remove the redundant custom code, and archive the decision under `docs/upstream-archive/`.
- When upstream does not fix it, adapt/reapply the minimal patch and update the ledger.
- Do not auto-merge upstream into custom work or discard custom changes.

## 8. Simulation-First and Milestone Testing
The user tests the application at milestone boundaries, not after every feature. Development must proceed using source analysis, simulation, automated checks, deterministic fixtures, mocks, and failure-path reasoning until the user chooses to test a milestone.

Each milestone needs explicit acceptance criteria, a simulation report, automated test results, known unverified behavior, and a user-test package. Visual feedback from the user may be approximate; use diagnostic records and reproducible evidence to investigate issues. Never present simulated behavior as runtime-confirmed.

## 9. Backup and Diagnostic Requirements
Persistent-state features must include appropriate backups, recovery, and rollback. An opt-in test/diagnostic mode must provide structured logs, correlation IDs, redaction, export, and log rotation. The complete GitHub-friendly diagnostic bundle must remain below 25 MiB (hard cap 25,000,000 bytes). Diagnostic mode is off by default and must not burden ordinary use. Logs, backups, model data, and private user data must never be committed to the repository.

Detailed implementation requirements are in `docs/TESTING_AND_DIAGNOSTICS.md`.

## 10. Product Principles and Scope
- Local-first execution and privacy by default.
- Reuse existing and upstream functionality where suitable.
- Professional, verifiable task execution.
- Persistent and user-controllable memory.
- Modular tools and integrations.
- GUI-first interaction.
- Resource-aware operation on fixed hardware.
- Honest reporting of capabilities, tests, and limitations.
- No unrequested features, releases, publishing, or deployment.
- The user's explicit request defines each task's scope; no broad rewrites or unrelated redesigns.
