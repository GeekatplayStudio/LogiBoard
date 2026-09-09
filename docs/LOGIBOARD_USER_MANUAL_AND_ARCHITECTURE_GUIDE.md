# LogiBoard System Architecture & Comprehensive User Manual

**Version:** 2.1.0
**Status:** **Software audit passed with documented environment-dependent limits**
**Current Audit:** 676 Vitest Tests + 192 Pytest Tests; lint, TypeScript, production build, live HTTP layer workflow, and 11 selected source mutants passed
**Supported Target Languages:** 10 Languages (TypeScript, JavaScript, Python, C, C++, Go, Rust, Ruby, PHP, MicroPython)

> This manual contains a broad product overview. The [generated 82-node reference](node-reference/README.md) is authoritative for node IDs and socket contracts. See [validation evidence](AUDIT_VALIDATION.md) before interpreting “verified”: browser 3D interaction, physical devices, live model providers, adapter output for every language, and exhaustive mutation coverage remain open.

---

## 1. System Overview & Architecture

LogiBoard is an advanced **Visual Algorithm Engineering & Cross-Compilation Platform**. It translates visual node graphs into verified code, and deconstructs complex source code from arbitrary programming languages into visual logic flows.

```
                                  ┌────────────────────────────────┐
                                  │      Next.js 16 Frontend       │
                                  │ React 19, XYFlow, Zustand Store│
                                  └───────────────┬────────────────┘
                                                  │
                    ┌─────────────────────────────┼─────────────────────────────┐
                    │ (REST / JSON API)           │ (Web Serial / BLE)          │ (Local Codegen)
                    ▼                             ▼                             ▼
   ┌────────────────────────────────┐ ┌────────────────────────┐ ┌────────────────────────────────┐
   │    Python FastAPI Backend      │ │       Device Lab       │ │    Multi-Language Compiler     │
   │  - LangGraph Execution Engine  │ │  - ESP32 / Arduino MCU │ │  - 10 Target Cross-Compiler    │
   │  - Ollama LLM Code Decompiler  │ │  - Live Telemetry CDC  │ │  - Auto Standard Lib Header    │
   │  - Passive Formula Evaluator   │ │  - Bluetooth GATT Sync │ │  - Modular Runtime Helpers     │
   └────────────────────────────────┘ └────────────────────────┘ └────────────────────────────────┘
```

---

## 2. Supported Programming Languages & Syntax Expressivity

LogiBoard's node library covers all core programming constructs across **10 languages**:

| Language | Syntax & Paradigm | Core Language Constructs | Mapped Node Types |
| :--- | :--- | :--- | :--- |
| **TypeScript** | Static typed, async/await | `let/const`, `interface`, `Promise`, `setTimeout` | `constNum`, `delayNode`, `compareNode`, `ifElseTrigger` |
| **JavaScript** | Dynamic, functional | `const`, arrow functions, `JSON.stringify` | `jsonStringifyNode`, `stringOpNode`, `mathNode` |
| **Python** | Multi-paradigm, indentation | `def`, `global`, `list`, `math`, `time.sleep` | `pythonScriptNode`, `listStatsNode`, `rangeNode` |
| **C (Arduino)**| Static procedural | `int/float`, `#include`, `setup()`, `loop()` | `wifiScan`, `usbSerialSend`, `forLoopNode` |
| **C++** | Object-oriented, templates | `std::cout`, `<cmath>`, `<string>`, namespaces | `mathFunctionNode`, `loggerNode`, `compareNode` |
| **Go** | Concurrent, compiled | `package main`, `func`, `fmt.Println`, `time` | `sequenceNode`, `splitTextNode`, `templateNode` |
| **Rust** | Memory-safe, expressive | `fn`, `let mut`, `println!("{:?}", ...)`, macros | `listSortNode`, `listUniqueNode`, `assertNode` |
| **Ruby** | Pure object-oriented | `def/end`, `Time.now`, `puts`, `Float()` | `counterNode`, `latchNode`, `toggleNode` |
| **PHP** | Dynamic scripting | `<?php`, `function`, `$var` sigils, `usleep()` | `condValue`, `gateNode`, `betweenNode` |
| **MicroPython**| Microcontroller Python | `time.ticks_ms()`, `time.sleep_ms()`, pins | `delayNode`, `gaugeNode`, `wifiConnect` |

---

## 3. Node Catalog Overview (82 Registered Nodes in 11 Categories)

The category lists below are a conceptual overview retained for orientation. Some names reflect earlier UI terminology. Use the [generated node reference](node-reference/README.md) for the current registered type IDs, exact ports/defaults, both-runtime default observations, implementation references, and limitations. Use [Node runtime audit](NODE_RUNTIME_AUDIT.md) for audited family behavior and resolved defects.

### 3.1 Inputs (7 Nodes)
- `constNum`: Number literal constant (integer or floating-point).
- `constBool`: Boolean constant (`true` / `false` flag).
- `constString`: String literal constant.
- `sliderInput`: Interactive range slider ($0..100$ or custom range).
- `textAreaInput`: Multi-line raw text and JSON payload editor.
- `triggerInput`: Manual button trigger to start execution flows.
- `toggleSwitch`: Interactive latching boolean toggle button.

### 3.2 Logic (7 Nodes)
- `andNode`: Multi-input logical AND gate ($A \land B \land \dots$).
- `orNode`: Multi-input logical OR gate ($A \lor B \lor \dots$).
- `notNode`: Logical NOT inverter ($\neg A$).
- `xorNode`: Multi-input exclusive OR ($A \oplus B$).
- `nandNode`: Multi-input NAND inverter ($\neg (A \land B)$).
- `norNode`: Multi-input NOR inverter ($\neg (A \lor B)$).
- `xnorNode`: Multi-input equivalence gate ($\neg (A \oplus B)$).

### 3.3 Control Flow (13 Nodes)
- `ifElseTrigger`: Conditional router directing trigger to `onTrue` or `onFalse`.
- `condValue`: Ternary data selector (returns `trueVal` or `falseVal` based on condition).
- `forLoopNode`: Counted loop firing `loopBody` for $N$ iterations with current `index`.
- `whileLoopNode`: Condition-driven loop with iteration safety guard.
- `counterNode`: Stateful counter with increment, decrement, and reset triggers.
- `delayNode`: Non-blocking async timer delaying execution by $N$ milliseconds.
- `gateNode`: Flow controller allowing signals through only when `open == true`.
- `latchNode`: Memory cell holding state until set or reset.
- `onceNode`: One-shot guard executing only on the first trigger pulse.
- `sequenceNode`: Cyclic multi-stage trigger sequencer (Step 1 $\rightarrow$ Step 2 $\dots$).
- `toggleNode`: Trigger-activated alternating state flipper.
- `rangeNode`: Window comparator with `inside`, `above`, and `below` trigger outputs.
- `stateNode`: Stateful machine state register.

### 3.4 Math & Compare (15 Nodes)
- `mathNode`: Multi-variable formula expression parser (e.g. `(a * 2) + (b / 3)`).
- `mathFunctionNode`: Unary/binary functions (`abs`, `sqrt`, `pow`, `sin`, `cos`, `tan`, `min`, `max`, `mod`, `floor`, `ceil`).
- `compareNode`: Relational comparison ($==, \ne, <, \le, >, \ge$).
- `clampNode`: Restricts number within minimum and maximum bounds.
- `mapRangeNode`: Linear transformation from $[inMin, inMax]$ to $[outMin, outMax]$.
- `lerpNode`: Linear interpolation between $A$ and $B$ by factor $T$.
- `roundToNode`: Rounding to specified decimal precision.
- `betweenNode`: Range inclusion checker ($min \le x \le max$).
- `constantPI`, `constantE`: Mathematical constants $\pi$ and $e$.
- `randomNumNode`, `noiseGeneratorNode`: Pseudorandom number & Perlin noise generators.
- `bitwiseNode`: Bitwise operations (`AND`, `OR`, `XOR`, `NOT`, `SHL`, `SHR`).
- `pidControllerNode`: Proportional-Integral-Derivative feedback controller.

### 3.5 Data & Text (10 Nodes)
- `stringOpNode`: Text operations (uppercase, lowercase, length, trim, reverse).
- `splitTextNode`: Tokenizes text by delimiter, whitespace, or newlines into a list.
- `joinTextNode`: Combines list of items into a delimited string.
- `substringNode`: Extracts slice $[start, end]$ from text.
- `replaceTextNode`: Search-and-replace substring or regular expression.
- `templateNode`: String interpolation using `{variable}` placeholders.
- `jsonParseNode`: Parses JSON string into object with error handling.
- `jsonStringifyNode`: Serializes data structure to formatted JSON.
- `regexMatchNode`: Regular expression extraction with capture groups.
- `regexReplaceNode`: Regex pattern replacement.

### 3.6 Lists (9 Nodes)
- `listStatsNode`: Statistical aggregations (`sum`, `avg`, `min`, `max`, `count`, `median`).
- `listSortNode`: Ascending/descending sorting for numbers and text.
- `listSliceNode`: Slices sub-array $[start, end]$.
- `listAppendNode`: Appends element to list.
- `listGetNode`: Retrieves element at zero-indexed position.
- `listLengthNode`: Computes total array element count.
- `listUniqueNode`: Deduplicates array preserving insertion order.
- `listContainsNode`: Checks whether item exists in list.
- `listFrequencyNode`: Computes frequency distribution & top-N rankings.

### 3.7 Outputs (6 Nodes)
- `loggerNode`: Visual execution console logger.
- `textOutputNode`: Canvas text display card.
- `gaugeNode`: Circular analog/percentage gauge readout.
- `chartNode`: Time-series graph visualizer.
- `assertNode`: Automated test assertion verifier with pass/fail triggers.
- `httpResponseNode`: Web service response formatter.

### 3.8 AI, Neural Network, AI Models & Device Lab (12 Nodes)
- `pythonScriptNode`: Sandboxed server-side Python computation node.
- `httpRequestNode`: Async HTTP GET/POST network request dispatcher.
- `webhookNode`: Inbound webhook listener.
- `synapseNode`: Weighted neural connection ($out = in \times weight$).
- `thresholdNeuron`: Binary firing neuron ($out \ge threshold$).
- `maxSelectorNode`: Winner-take-all multi-channel selector.
- `denseLayer`: Multi-input matrix multiplication layer.
- `imageInputGrid`: 8x8 / 16x16 pixel matrix with image upload.
- `denseModelNode`: Multi-layer neural network classifier.
- `wifiScan`: Hardware ESP32/PC WiFi network scanner.
- `wifiConnect`: WiFi access point authentication & join.
- `usbSerialSend`: USB CDC serial data transmitter.

---

## 4. How to Use the UI & Developer Features

1. **Building Logic from Code / Natural Language**:
   - Open the **Code Panel** (right sidebar) $\rightarrow$ click the **Pencil Icon** $\rightarrow$ paste source code or type a prompt $\rightarrow$ click **Build Logic**.
   - The AI analyzer translates the code into nodes, audits wiring, and places the graph with topological auto-layout.
2. **Pre-Execution Verification (The Shield)**:
   - Click the **Shield Icon** on the toolbar to run a full dry-run. It evaluates all passive nodes in dependency order and audits for un-triggered loops or orphaned ports.
3. **Automated Test Generator (The Flask)**:
   - Click the **Flask Icon** to automatically synthesize a runnable Vitest test suite that tests all computed outputs on the current canvas.
4. **Saving & Reloading Workflows**:
   - Click **Save** to export the entire canvas to `.json`. Drag-and-drop any `.json` file back onto the canvas to reload it.
5. **Cross-Compiling to Any Language**:
   - In the Code Panel, switch the target language dropdown (Python, C++, TypeScript, Go, Rust, Ruby, PHP, MicroPython) to instantly view clean, executable code.

---

## 5. Verification & Quality Standards

- **ESLint**: final audit rerun passed with 0 errors and 0 warnings (`npm run lint`).
- **TypeScript**: standalone nonincremental check and the production-build TypeScript phase passed.
- **Vitest**: 676 tests across 38 files passed. Library-level “E2E” tests are workflow integration tests, not browser E2E.
- **Pytest**: 192 backend tests passed.
- **Mutation audit**: all 11 selected production-source mutants were killed. This is a bounded mutation sample, not a whole-project mutation score.
- **Live HTTP workflow**: passed portal transport for `0`, `false`, `null`, strings, and objects; shared sum; missing-source error; and cross-layer trigger trace against a freshly launched backend.
- **Module guardrail**: no source module over 500 physical lines under `src`, `backend`, or `scripts` in the final audit scan.
- **Open validation**: browser E2E/visual 3D checks, physical hardware, live model-provider behavior, exhaustive input spaces, and exhaustive mutation coverage.

## Node system audit and searchable manual (2026-09-08)

The authoritative audit update is [Node audit user guide](NODE_AUDIT_USER_GUIDE.md), with [all 82 node references](node-reference/README.md), [runtime findings](NODE_RUNTIME_AUDIT.md), and [validation evidence](AUDIT_VALIDATION.md). It documents live layer portals, shared parameter aggregation, generated programs, the local vector database and Build Logic retrieval. Earlier broad claims of complete correctness should be read with the explicit coverage limits in this audit.
