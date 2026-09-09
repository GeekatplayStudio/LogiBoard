# Node-system audit implementation plan

Scope: audit every registered node against its declared ports, configuration and runtime behavior; prioritize layer portals and shared multidimensional parameters. Preserve existing workspace changes.

1. Establish frontend/backend baselines and enumerate contracts and implementation coverage.
2. Audit and repair layer/shared-state propagation with regression workflows.
3. Generate versioned per-node documentation and a local searchable vector index for natural-language graph building, with explicit intended/observed behavior and verification limits.
4. Run unit, integration, workflow/end-to-end, mutation, type/lint and production build validation. Record commands and actual outcomes; never mark untested behavior resolved.
5. Publish user manual, audit findings and resolution evidence. Keep new/modified modules within 500 lines; identify pre-existing violations.

Roles: PM coordinates scope/evidence; Code Designer audits execution and retrieval architecture; UI Designer checks 3D state/view consistency; Project Inspector independently validates contracts and tests.

Completion: software audit fixes, 82-node reference/index, retrieval integration and evidence delivered. Final validation: 676 frontend tests, 192 backend tests, lint, standalone TypeScript, production build, live HTTP portal/value/trigger workflow and 11 selected production-source mutants pass. Browser E2E/3D visuals and live hardware/model behavior remain explicitly open. See docs/NODE_AUDIT_USER_GUIDE.md and docs/AUDIT_VALIDATION.md.
