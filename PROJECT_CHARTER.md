# PROJECT_CHARTER.md — LocalMaxxer-Extra

## 1. Project Identity

**Project:** LocalMaxxer-Extra  
**Repository:** https://github.com/namep0001/LocalMaxxer-Extra  
**Type:** Personal fork and extension of LocalMaxxer

LocalMaxxer-Extra is a personal extension of the existing LocalMaxxer application. Its purpose is to add capabilities the upstream application does not provide, or improve capabilities that are insufficient for the user's intended workflows.

## 2. Development Philosophy

**Extend the existing application. Do not reinvent its working capabilities.**

The project must:
1. Inspect the current implementation before developing anything.
2. Reuse existing features whenever they satisfy the requirement.
3. Monitor upstream development and evaluate relevant improvements.
4. Adopt upstream implementations when they are suitable and better than custom alternatives.
5. Replace inferior custom implementations with better upstream solutions when practical.
6. Keep custom modifications modular and maintainable to reduce conflicts with upstream updates.
7. Implement only genuinely missing capabilities or improvements required by the user's workflows.

Every requested feature must undergo a capability gap analysis:

- **Already Supported:** Use the existing implementation.
- **Partially Supported:** Extend the existing implementation.
- **Missing:** Implement the capability.
- **Available Upstream:** Evaluate and reuse the upstream implementation.
- **Better External Solution:** Integrate an existing specialized tool instead of reinventing it.

## 3. Overall Product Objective

The final application should provide a powerful, personal, local-first, multimodal AI assistant capable of understanding instructions, reasoning, planning, using tools, controlling software, creating content, and completing complex tasks.

Existing LocalMaxxer capabilities remain part of the product. They are not automatically development tasks or candidates for reimplementation.

Development focuses on filling the gaps between the existing application and the user's requirements.

## 4. Development Priorities

The detailed phase order and scope are defined in `ROADMAP.md`. The priority areas are:

1. Project foundation and existing-capability audit.
2. Upstream compatibility and future maintenance.
3. Persistent intelligence and memory.
4. Professional autonomous agent mode.
5. Universal agent and tool ecosystem.
6. Creative and development integrations.
7. Multimodal capabilities.

## 5. Fixed Hardware Baseline

**This hardware configuration is permanent and must be treated as an immutable project constraint.**

Do not assume or plan for future RAM, GPU, CPU, motherboard, or storage upgrades. All features and resource estimates must target this exact configuration.

| Component | Fixed specification |
|---|---|
| Operating System | Windows 10 Enterprise |
| OS Version | 10.0.19045 |
| Architecture | 64-bit |
| Motherboard / System | MSI MS-7D48 |
| CPU | Intel Core i5-12400F |
| CPU topology | 6 cores / 12 logical processors |
| GPU | NVIDIA GeForce RTX 4060 |
| GPU VRAM | 8GB |
| System RAM | 16GB DDR4-2666 |
| RAM manufacturer | Golden Empire |
| HDD | Seagate ST2000DM001-1ER164 — 2TB |
| SSD 1 | Samsung 850 EVO — 250GB |
| SSD 2 | SKHynix_HFS256GEJ4X112N — 256GB |
| Windows installation | SKHynix 256GB SSD |

### Hardware policy

Heavier workloads require creative engineering solutions, not assumed hardware upgrades.

Consider:
- Model quantization.
- CPU/GPU workload distribution.
- Selective and sequential model loading.
- Memory-efficient inference.
- Model offloading.
- Context and memory compression.
- Disk-backed storage and caching.
- Resource-aware task scheduling.
- Smaller specialized models for individual tasks.
- Efficient tool orchestration.

The application must remain practical on the fixed hardware. If a workload cannot reasonably run within its limits, investigate alternative approaches and clearly document unavoidable limitations.

## 6. Core AI Engine Policy

Core inference-engine development is not a primary project priority. Preserve the existing Rust/Vulkan engine and its working performance.

Modify the engine only when:
- A bug blocks a requested capability.
- A performance issue prevents practical implementation.
- A technical limitation has no better solution at the application or integration layer.
- A clearly justified solution can be tested and shown to improve the situation.

Do not redesign the inference engine without a concrete requirement.

## 7. Product Principles

- Local-first execution and privacy by default.
- Reuse existing and upstream functionality where suitable.
- Professional, verifiable task execution.
- Persistent and user-controllable memory.
- Modular tools and integrations.
- GUI-first interaction.
- Resource-aware operation on the fixed hardware.
- Honest reporting of capabilities, tests, and limitations.
- No unrequested features, publishing, or deployment.

## 8. Scope Control

The user's explicit request defines the scope of each task. Existing capabilities are not to be rebuilt simply because they appear in the overall product vision. The project must prioritize missing capabilities and practical improvements only.
