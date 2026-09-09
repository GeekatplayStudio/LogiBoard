# Node runtime audit

Audited September 8, 2026 (America/Denver). This report distinguishes declared contracts, tested behavior, and unverified conditions. It supersedes blanket correctness/mutation claims in the historical catalog report.

## Registry contract coverage

All 82 registered node types run through `src/lib/__tests__/node-runtime-contracts.test.ts`. For each type the suite builds data inputs from the actual registry defaults, checks every declared data output exists, checks its default primitive type (nullable results and `any` are permitted), rejects undocumented passive output keys, and checks each returned trigger handle is declared. `textOutputNode.value` is a documented internal display value with no public data socket. Python Script, Ollama LLM, and Ollama VLM deliberately return no frontend passive values: their data requires backend active execution.

This registry sweep is a contract check, not proof that every configuration or workflow is correct. No socket contract enumerates the complete shape of an `any` value. Enabled bypass deliberately returns the primary input on the primary output, which may change its normal result type and omits secondary results.

## Per-family implementation and evidence

Each node ID below is included in the contract sweep. Existing focused suites exercise additional computations; edge-case and environment limitations are explicit.

| Family and node IDs | Intended / observed runtime behavior | Verification and limits |
| --- | --- | --- |
| Inputs: `triggerInput`, `constNum`, `constBool`, `constString`, `sliderInput`, `textAreaInput`, `currentTimeNode` | Manual trigger starts flow; constants expose config values; slider clamps bounds; multiline input preserves text; clock provides epoch and formatted time. | Default contracts and catalog data tests; real clock output varies by environment, slider step is a UI choice rather than quantization in compute. |
| Layer input: `layerInputNode` | Exposes imported shared value on `value`; explicit null, false, zero and empty string must survive transport. | New null/falsy regression vectors in both languages. Cross-layer resolution/trigger traversal has separate layer audit evidence. |
| Logic: `andGate`, `orGate`, `notGate`, `xorGate`, `norGate`, `nandGate`, `xnorGate`, `toggleNode`, `latchNode` | Boolean gates, truth-based XOR; toggle flips/reset; latch sets/reset config state. | Catalog truth tables and state transitions; new XOR non-boolean parity cases. Arbitrary objects/empty lists still have language-specific truthiness and should enter explicit conversion nodes. |
| Control: `ifElseTrigger`, `condValue`, `delayNode`, `forLoopNode`, `whileLoopNode`, `counterNode`, `rangeNode`, `gateNode`, `onceNode`, `sequenceNode` | Branch/route triggers, select a value, wait, iterate, mutate count, check range, gate/restrict/cycle events. | Catalog structure tests and stateful/trigger suites. Loops execute in store/backend orchestration, not passive compute. While loop has a safety cap. Unknown trigger IDs are outside registry coverage. |
| Math: `randomNode`, `mathNode`, `mathFunctionNode`, `compareNode`, `expressionNode`, `clampNode`, `mapRangeNode`, `lerpNode`, `betweenNode`, `roundToNode` | Random inclusive integer bounds; safe formulas; math operators; comparison/coercion; clamp/remap/interpolate/round. | Catalog data vectors, safe evaluator and generated-program execution; new strict comparison equality, signed/scientific numeric-string and half-integer rounding cases. NaN/infinity, extreme magnitudes and fractional random bounds are not exhaustively normalized across runtimes. |
| Text: `filterNode`, `stringOpNode`, `replaceTextNode`, `splitTextNode`, `joinTextNode`, `substringNode`, `templateNode`, `jsonParseNode`, `jsonStringifyNode`, `toNumberNode`, `toStringNode`, `toBooleanNode`, `regexMatchNode` | Transform/filter/split/join text, substitute placeholders, parse/format JSON, convert types and match regular expressions. | Catalog data and passive parity cases. Unicode length/index semantics, JS/Python regex dialects, deeply nested/cyclic objects and resource exhaustion are not proven equivalent. |
| Lists: `listAppendNode`, `listLengthNode`, `listGetNode`, `listStatsNode`, `listSortNode`, `listSliceNode`, `listFrequencyNode`, `listUniqueNode`, `listCountItemNode`, `listContainsNode` | Accumulate/count/index/aggregate/sort/slice lists and compare items for frequency, uniqueness or membership. | Catalog structures covers empty/index/negative index, numeric filtering, sort direction, case sensitivity, reset and insertion order. Heterogeneous object equality and locale ordering are not universally portable. |
| Outputs: `loggerNode`, `textOutputNode`, `assertNode`, `valueListNode`, `gaugeNode`, `layerOutputNode` | Log/display/compare/accumulate/visualize values; portal exports its value on declared `value` socket. | Catalog structures plus fixed portal socket and falsy/null vectors. Assertions use scalar/coercive equality, not a universal deep-object assertion. |
| AI/scripts: `pythonScript`, `ollamaLLM`, `ollamaVLM`, `contractStubNode` | Backend script execution and model requests; stub exposes configured mock response and continues flow. | Frontend explicitly skips passive-result assertions for three remote nodes. Stub passive response and trigger continuation tested. Live model quality/availability and arbitrary user Python execution not certified. Mock responses are not real external service calls. |
| Neural: `thresholdNeuron`, `maxSelectorNode`, `synapseNode`, `leakyIntegrateFire` | Threshold/rank/weight/integrate signals. Maximum must exclude `enabled` metadata. | Catalog structures plus all-negative/fractional maximum and bypass tests; selected backend parity vectors. Neuron simulation correctness does not imply biological or trained-model accuracy. |
| AI model: `imageInputGrid`, `denseLayer`, `conv1dLayer`, `outputLayerNode` | Expose image values; deterministic seeded dense/convolution transforms; output vector and argmax. | Existing neural math/shape tests and default contracts. These use generated weights, not learned models; tests do not validate training or prediction quality. |
| Device: `wifiScan`, `wifiConnect`, `bleScan`, `usbSerialSend` | Simulated scans/connectivity and serial send state; external transports may perform real I/O. | Existing device suites and mock scan/connect catalog vectors. Passing simulation cannot certify radios, physical hardware or USB connectivity. |

## Resolved computation defects

| Defect | Change | Regression evidence |
| --- | --- | --- |
| Export portal returned `exportedValue` instead of declared `value` | Both runtimes now emit `value`; passive compute no longer fabricates trigger data. | Registry contract sweep; both-language portal data vectors. |
| Import replaced explicit null with stale/default value | Frontend checks field presence; backend retains dictionary-presence semantics. | Null/falsy parameterized tests; source mutant reverting null handling is killed. |
| Maximum selector included enabled=true as 1 | Both runtimes exclude control metadata. Generated code already excluded it. | Negative/fractional tests; frontend/backend source mutants killed. |
| XOR compared raw identity in frontend | Compare boolean truth values, matching backend for scalar numeric cases. | 1/2 and 0/false vectors; source mutant killed. |
| Backend Math Function used banker's rounding | Half-integer ties round toward positive infinity, matching JS. | 2.5, -1.5, -2.5 vectors in both engines; backend mutant killed. |
| Backend comparison mishandled signed/scientific strings and allowed lexical ordering | Reuse numeric coercion; ordered operators require numeric conversion. | Signed/scientific and nonnumeric relational cases in both engines. |
| Frontend External Contract Stub terminated trigger chain | Return declared `outTrigger`. | Mock response and trigger continuation regression. Backend registration handled in layer/runtime integration. |

## Tests and real mutation evidence

Focused command: `npx vitest run src/lib/__tests__/node-runtime-contracts.test.ts src/lib/__tests__/node-catalog-exhaustive-data.test.ts src/lib/__tests__/node-catalog-exhaustive-structures.test.ts src/lib/__tests__/node-sweep.test.ts src/lib/__tests__/layer-portals.test.ts src/lib/__tests__/execution-helpers.test.ts src/lib/__tests__/mutation-node-logic.test.ts src/lib/__tests__/codegen-exec.test.ts` — **452 passed, 8 files** at the recorded run.

Backend command: `python -m pytest backend/tests/test_node_runtime_contracts.py backend/tests/test_nodes_exhaustive.py backend/tests/test_passive_parity.py -q` — **86 passed**.

`node scripts/audit-mutations.cjs` copies frontend source into a temporary isolated directory, changes one actual production expression at a time and reruns existing assertions. Initial result was **7 killed / 8**, revealing a missing equality-boundary assertion for strict comparison. After adding the regression, **8 selected mutants were killed**. `docs/audit/mutation-results.json` records baseline and per-mutant failed assertion counts; compile/infrastructure errors are classified separately, not counted as kills.

`python scripts/audit_backend_mutations.py` similarly mutates copied production Python for maximum filtering, rounding, and portal socket names: **3 selected mutants killed**. Results are in `docs/audit/backend-mutation-results.json`. This is a small targeted mutation sample, not a whole-codebase mutation score.

The historical `mutation-node-logic.test.ts` and `test_node_mutations.py` are retained as expression illustrations, with misleading score summaries removed. They do not count as production mutation coverage.

Generated JavaScript/Python programs execute in `codegen-exec.test.ts`; that is workflow/code-generation integration, not browser E2E. Full suite, production build, browser workflows and layer/store checks are consolidated separately by the coordinating audit. Do not infer physical device or live model verification from these tests.
