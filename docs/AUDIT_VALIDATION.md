# Node system validation evidence

Audit date: 2026-09-08. These results describe local execution, not a guarantee that every possible graph, device, or external service works.

## Baseline

| Command | Observed result |
| --- | --- |
| `npm test` | 474 passed, 1 failed: first layer-portals registration test exceeded its 5-second timeout during cold parallel startup. |
| `python -m pytest -q` | 156 passed in 18.07 seconds. |
| `npm run lint` | 9 errors and 5 warnings in menu UI and storage test mocks. |
| `npm run typecheck` | Incremental compiler stayed running without output; stopped only the audit-owned compiler process and reran without incremental cache. |

## Repairs and observed reruns

- Menu persisted state now uses `useSyncExternalStore`, including server snapshots, and subscribes to storage/target changes. Removed effect-triggered synchronous state updates and unused imports. Insertion placement uses the node count to produce deterministic offsets. Test callback signatures are explicit.
- Split the 835-line robotics sample into three typed layer fixture modules without changing node contents or ordering. A scan of `.ts`, `.tsx`, `.js`, `.mjs`, and `.py` under `src`, `backend`, and `scripts`, excluding dependencies and Python environments, found no other file over 500 physical lines before new audit additions.
- `npm test` rerun: **654 tests passed in 36 files**, 3.07 seconds. The original timeout did not recur and its limit was not relaxed.
- `node node_modules/typescript/bin/tsc --noEmit --incremental false`: **passed** after the execution-slice type error was repaired.
- Latest lint during active edits: zero errors, one execution-slice unused-variable warning reported to its owner. Final verification is recorded below when complete.

## Live HTTP workflow

Run the self-contained smoke script. It selects a free port, starts a fresh backend with model warmup disabled, runs the checks, and stops that process:

```powershell
python scripts/audit-http-workflow.py --launch
```

**Passed** against the running server:

1. Consumer layer submitted before producer layer; exported `0`, `false`, `null`, string, and object arrive unchanged at the importing node instead of its stale cached value `999`.
2. Two shared math instances in separate layers aggregate `2` and `5` into `7` for both outputs.
3. A missing portal exporter produces an explicit HTTP 500 error containing the source-resolution failure instead of silently accepting cached data.
4. A trigger crosses from the producer's export portal through an import portal into a counter in another layer; the exact backend trace is `start → export → import → counter` and the counter increments once.

This exercises HTTP request parsing, layer flattening, the compiled backend graph and JSON response serialization. Lifespan is disabled to avoid unrelated background model warmup; model generation and connected hardware are not covered.

## Coverage boundaries

- Existing `e2e-complex-roundtrip.test.ts` is a library-level graph/spec/code/serialization workflow test. It is **not browser end-to-end coverage**.
- Browser end-to-end and visual 3D verification are **blocked**: the documented browser bootstrap returned `No browser is available`; its supported troubleshooting discovery returned an empty browser list. No interactive browser workflow was claimed as passed.
- Existing `mutation-node-logic.test.ts` and `test_node_mutations.py` compare handcrafted mutant expressions to expected constants. They do not mutate or exercise production code, so their passing counts are **not a production mutation score**. The separate source-mutation audit provides the actual mutation evidence.
- External LLM providers, devices, physical serial/Bluetooth transport and GPU rendering require their respective runtime environments. Mocked/unit checks do not resolve those live integration requirements.

## Final verification

Final software verification (2026-09-08):

| Check | Result |
| --- | --- |
| `npm test` | 676 passed, 38 files; includes node contracts, store/layer triggers, NL validation, generated JavaScript/Python portal workflows and existing integration suites. |
| `python -m pytest -q` | 192 passed. |
| `npm run lint` | Final rerun passed with no errors or warnings. |
| TypeScript | Final production build TypeScript phase and standalone nonincremental check passed. |
| `npm run build` | Final production build passed; all three application routes generated successfully. |
| `python scripts/audit-http-workflow.py --launch` | Passed against a fresh server: five portal values, shared sum, missing-source failure, and exact cross-layer trigger trace. |
| Source mutation | 8/8 selected frontend mutants and 3/3 selected backend mutants killed; no survivors/invalid mutants. See `docs/audit/*mutation-results.json`. |
| Documentation/index | 82 generated pages/records, both-runtime passive observations; 12 index/retrieval tests pass. Source fingerprint confirmed current. |
| Module size | No source module over 500 physical lines under `src`, `backend`, `scripts`, excluding dependency/environments. |

Additional resolved defects include isolated editor evaluation errors, shared trigger-parameter aggregation, trigger-queue cleanup/cycle rejection, AI portal-ID remapping, and generated portal data/trigger resolution. See [user guide](NODE_AUDIT_USER_GUIDE.md).

**Open:** browser E2E/3D visual checks, physical hardware and live model behavior. No whole-project or exhaustive mutation certification is claimed.
