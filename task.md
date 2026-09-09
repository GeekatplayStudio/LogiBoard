# Task: Traditional Top Dropdown Menu Bar & Full App Options

- [x] 1. Architecture & Design Alignment <!-- id: 0 -->
  - [x] 1.1 Draft `implementation_plan.md` for PM, CD, UID, PI persona review <!-- id: 1 -->
  - [x] 1.2 Design Recent Files persistent manager (`src/lib/recent-files.ts`) <!-- id: 2 -->
  - [x] 1.3 Design Example Templates catalog (`src/lib/templates/index.ts`) <!-- id: 3 -->
- [x] 2. Core State & Store Enhancements <!-- id: 4 -->
  - [x] 2.1 Update `graph-slice.ts` & `types.ts` for selection helpers (`selectAllNodes`, `deselectAllNodes`) <!-- id: 5 -->
  - [x] 2.2 Update `persistence-slice.ts` to sync with Recent Files storage on save/load <!-- id: 6 -->
- [x] 3. Dropdown Menu Submodules (<500 lines per module) <!-- id: 7 -->
  - [x] 3.1 Create `src/components/node-editor/menu-bar/file-menu.tsx` (New, Open, Recent, Templates, Save, Save As, Export Report, Export Code, Clipboard) <!-- id: 8 -->
  - [x] 3.2 Create `src/components/node-editor/menu-bar/edit-menu.tsx` (Undo, Redo, Select All, Deselect, Delete, Clear, Reset States, Preferences) <!-- id: 9 -->
  - [x] 3.3 Create `src/components/node-editor/menu-bar/view-menu.tsx` (Terminal, Code Panel, Sidebar, Finder, 3D Dimension Stack, 3D Flow, Zoom) <!-- id: 10 -->
  - [x] 3.4 Create `src/components/node-editor/menu-bar/insert-menu.tsx` (Categorized node insertion for all 11 node groups) <!-- id: 11 -->
  - [x] 3.5 Create `src/components/node-editor/menu-bar/run-menu.tsx` (Run, Run Tests, Pause, Step, Delays, Loops, Clear Logs) <!-- id: 12 -->
  - [x] 3.6 Create `src/components/node-editor/menu-bar/code-menu.tsx` (Target languages, Copy Code, Download Code, Test Pane) <!-- id: 13 -->
  - [x] 3.7 Create `src/components/node-editor/menu-bar/tools-menu.tsx` (Device Lab, Command Palette, Finder, Dimension Stack, 3D View) <!-- id: 14 -->
  - [x] 3.8 Create `src/components/node-editor/menu-bar/help-menu.tsx` (Docs, Shortcuts, About, Node Catalog, Run Report) <!-- id: 15 -->
  - [x] 3.9 Create `src/components/node-editor/menu-bar/index.tsx` (Main desktop menu bar assembling all menus) <!-- id: 16 -->
- [x] 4. Layout Integration & Keyboard Shortcuts <!-- id: 17 -->
  - [x] 4.1 Integrate `AppMenuBar` into `src/app/page.tsx` top navbar <!-- id: 18 -->
  - [x] 4.2 Wire global hotkeys (`Ctrl+O`, `Ctrl+S`, `Ctrl+Shift+S`, `Ctrl+N`, `Ctrl+Shift+N`, `Ctrl+A`) <!-- id: 19 -->
- [x] 5. Testing, Verification & Quality Audit <!-- id: 20 -->
  - [x] 5.1 Author unit tests for `recent-files.ts` and template catalog loading <!-- id: 21 -->
  - [x] 5.2 Author unit tests for menu bar actions & store mutations <!-- id: 22 -->
  - [x] 5.3 Run Vitest & TypeScript typecheck with zero errors <!-- id: 23 -->
  - [x] 5.4 Check all files against the 500-line guardrail <!-- id: 24 -->
  - [x] 5.5 Write `walkthrough.md` <!-- id: 25 -->

# Node system audit (current)
- [x] Establish baselines and enumerate every node.
- [x] Audit and fix 3D layer portals and shared parameters.
- [x] Audit node input/output and computation contracts.
- [x] Build per-node manual and searchable vector database.
- [x] Integrate retrieval with natural-language graph generation.
- [x] Validate unit, integration, HTTP/generated-program workflows and selected source mutation suites; browser E2E remains open below.
- [x] Run typecheck, lint, build and module guardrails.
- [x] Record evidence and mark only verified issues resolved.

## Audit software completion evidence (2026-09-08)
- [x] Enumerated and documented all 82 registered nodes with exact contracts and both-runtime default observations.
- [x] Fixed live portal data/trigger traversal, shared configuration/trigger parameters, and inactive-layer refresh; regression workflows pass.
- [x] Added per-node manual, SQLite sparse vector index, retrieval tests, and integration with both builder prompt paths.
- [x] Executed unit/integration, store workflows, generated JS/Python programs, real HTTP workflows and selected production-source mutations.
- [x] Recorded computation fixes and verification limits in docs/NODE_RUNTIME_AUDIT.md and docs/NODE_AUDIT_USER_GUIDE.md.
- [ ] Browser E2E and 3D visual verification: unavailable browser; remains open.
- [ ] Physical devices and live model calls: environment-dependent; remains open.
- [x] Update the root README and documentation entry points with the 82-node audit, layer portal guide, vector index commands, final validation evidence, and explicit open limits.
