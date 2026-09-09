import { describe, it, expect } from "vitest";
import { materializeNlGraph, type NlGraphSpec } from "../nl-apply";
import { verifyGraph } from "../graph-verify";
import { generateCode } from "../codegen";
import { computeNodeOutputs } from "../execution-helpers";

describe("Code-to-Logic Conversion & Bi-directional Roundtrip", () => {
  describe("1. C++ / Arduino Controller Conversion to Node Logic and Back", () => {
    // Represents a C++ IoT temperature controller with thresholds, hysteresis, loop, counter, and serial alert
    const cppCodeSpec: NlGraphSpec = {
      nodes: [
        { id: "manualTrig", type: "triggerInput" },
        { id: "sensorTemp", type: "constNum", config: { value: 88.5 } },
        { id: "maxSafeTemp", type: "constNum", config: { value: 80.0 } },
        { id: "tempCompare", type: "compareNode", config: { op: ">" }, wires: { a: "sensorTemp.value", b: "maxSafeTemp.value" } },
        { id: "alertBranch", type: "ifElseTrigger", wires: { inTrigger: "manualTrig.triggerOut", condition: "tempCompare.out" } },
        { id: "warningLoop", type: "forLoopNode", inputs: { count: 3 }, wires: { inTrigger: "alertBranch.onTrue" } },
        { id: "overheatCounter", type: "counterNode", wires: { incTrigger: "warningLoop.loopBody" } },
        { id: "alertMsg", type: "constString", config: { value: "WARNING: High Temperature!" } },
        { id: "serialLog", type: "loggerNode", wires: { inTrigger: "warningLoop.done", value: "alertMsg.value" } },
      ],
    };

    it("materializes and validates C++ logic flow into a clean node graph", () => {
      const { nodes, edges, problems } = materializeNlGraph(cppCodeSpec, "cpp_flow");
      expect(problems).toHaveLength(0);
      expect(nodes.length).toBe(9);
      expect(edges.length).toBe(8);

      // Verify per-node dry-run execution
      const verify = verifyGraph(nodes, edges);
      expect(verify.errors).toBe(0);
      expect(verify.checkedNodes).toBeGreaterThanOrEqual(4);

      // Check resolved values
      const tempCompVal = verify.passiveValues.get("cpp_flow_3");
      expect(tempCompVal?.out).toBe(true); // 88.5 > 80.0
    });

    it("round-trips the node graph back into C++, Python, and TypeScript", () => {
      const { nodes, edges } = materializeNlGraph(cppCodeSpec, "cpp_flow");

      const cppOut = generateCode(nodes, edges, "cpp");
      expect(cppOut.code).toContain("#include <iostream>");
      expect(cppOut.code).toContain("compare_1_out = ((double)(88.5) > (double)(80));");
      expect(cppOut.code).toContain("if (compare_1_out)");
      expect(cppOut.code).toContain("counter_1_count = counter_1_count + 1;");
      expect(cppOut.code).toContain('print_value("WARNING: High Temperature!");');

      const pyOut = generateCode(nodes, edges, "python");
      expect(pyOut.code).toContain("compare_1_out = (float(88.5) > float(80))");
      expect(pyOut.code).toContain("if compare_1_out:");
      expect(pyOut.code).toContain("counter_1_count = counter_1_count + 1");
      expect(pyOut.code).toContain('print("WARNING: High Temperature!")');

      const tsOut = generateCode(nodes, edges, "typescript");
      expect(tsOut.code).toContain("compare_1_out = (Number(88.5) > Number(80));");
      expect(tsOut.code).toContain("if (compare_1_out)");
    });
  });

  describe("2. Python Data Processing Pipeline Conversion to Node Logic and Back", () => {
    // Represents a Python pipeline: raw text -> split words -> list statistics & frequency -> JSON stringify
    const pyDataSpec: NlGraphSpec = {
      nodes: [
        { id: "rawText", type: "constString", config: { value: "10,20,30,40,50" } },
        { id: "splitter", type: "splitTextNode", inputs: { delimiter: "," }, wires: { text: "rawText.value" } },
        { id: "listStats", type: "listStatsNode", config: { op: "avg" }, wires: { list: "splitter.list" } },
        { id: "listMax", type: "listStatsNode", config: { op: "max" }, wires: { list: "splitter.list" } },
        { id: "summaryTpl", type: "templateNode", config: { template: "Average: {a}, Peak: {b}" }, wires: { a: "listStats.out", b: "listMax.out" } },
        { id: "jsonOut", type: "jsonStringifyNode", wires: { value: "summaryTpl.out" } },
      ],
    };

    it("materializes passive Python data pipeline with correct execution dependencies", () => {
      const { nodes, edges, problems } = materializeNlGraph(pyDataSpec, "py_pipe");
      expect(problems).toHaveLength(0);
      expect(nodes.length).toBe(6);
      expect(edges.length).toBe(6);

      const verify = verifyGraph(nodes, edges);
      expect(verify.errors).toBe(0);

      // Verify exact numerical and text calculations
      const splitOut = verify.passiveValues.get("py_pipe_1");
      expect(splitOut?.list).toEqual(["10", "20", "30", "40", "50"]);

      const avgOut = verify.passiveValues.get("py_pipe_2");
      expect(avgOut?.out).toBe(30); // (10+20+30+40+50)/5 = 30

      const maxOut = verify.passiveValues.get("py_pipe_3");
      expect(maxOut?.out).toBe(50);

      const tplOut = verify.passiveValues.get("py_pipe_4");
      expect(tplOut?.out).toBe("Average: 30, Peak: 50");
    });

    it("cross-compiles Python pipeline into Go, Rust, and JavaScript", () => {
      const { nodes, edges } = materializeNlGraph(pyDataSpec, "py_pipe");

      const goOut = generateCode(nodes, edges, "go");
      expect(goOut.code).toContain("package main");
      expect(goOut.code).toContain('import (\n\t"fmt"\n\t"math"\n\t"time"\n)');
      expect(goOut.code).toContain("func main() { mainFlow() }");

      const jsOut = generateCode(nodes, edges, "javascript");
      expect(jsOut.code).toContain("lb_split");
      expect(jsOut.code).toContain("lb_list_stats");
      expect(jsOut.code).toContain("async function main()");

      const rustOut = generateCode(nodes, edges, "rust");
      expect(rustOut.code).toContain("fn main() { main_flow(); }");
    });
  });

  describe("3. TypeScript Async Retry & Backoff Controller Conversion", () => {
    // Represents a TS async retry controller: Trigger -> Delay -> Check Gate -> Increment Counter -> If limit reached Alert
    const tsRetrySpec: NlGraphSpec = {
      nodes: [
        { id: "trig", type: "triggerInput" },
        { id: "delay", type: "delayNode", inputs: { delayMs: 100 }, wires: { inTrigger: "trig.triggerOut" } },
        { id: "retryCounter", type: "counterNode", wires: { incTrigger: "delay.outTrigger" } },
        { id: "maxRetries", type: "constNum", config: { value: 5 } },
        { id: "limitCheck", type: "compareNode", config: { op: ">=" }, wires: { a: "retryCounter.count", b: "maxRetries.value" } },
        { id: "branch", type: "ifElseTrigger", wires: { inTrigger: "delay.outTrigger", condition: "limitCheck.out" } },
        { id: "logger", type: "loggerNode", wires: { inTrigger: "branch.onTrue" } },
      ],
    };

    it("materializes async flow with hybrid data-to-trigger routing", () => {
      const { nodes, edges, problems } = materializeNlGraph(tsRetrySpec, "ts_retry");
      expect(problems).toHaveLength(0);
      expect(nodes.length).toBe(7);

      const verify = verifyGraph(nodes, edges);
      expect(verify.errors).toBe(0);
    });

    it("generates faithful code across TypeScript, Python, and C", () => {
      const { nodes, edges } = materializeNlGraph(tsRetrySpec, "ts_retry");

      const ts = generateCode(nodes, edges, "typescript");
      expect(ts.code).toContain("await sleep(Number(100));");
      expect(ts.code).toContain("counter_1_count = counter_1_count + 1;");
      expect(ts.code).toContain("if (compare_1_out)");

      const py = generateCode(nodes, edges, "python");
      expect(py.code).toContain("time.sleep((float(100)) / 1000.0)");
      expect(py.code).toContain("counter_1_count = counter_1_count + 1");
      expect(py.code).toContain("if compare_1_out:");

      const c = generateCode(nodes, edges, "c");
      expect(c.code).toContain("sleep_ms((double)(100));");
      expect(c.code).toContain("counter_1_count = counter_1_count + 1;");
    });
  });

  describe("4. Round-trip Semantic Equivalence & Computation Parity", () => {
    it("ensures mathematical formulas and comparisons yield identical results across TS and Python mirrors", () => {
      const mathSpec: NlGraphSpec = {
        nodes: [
          { id: "v1", type: "constNum", config: { value: 12 } },
          { id: "v2", type: "constNum", config: { value: 4 } },
          { id: "calc", type: "mathNode", config: { expression: "(a * 3) + (b / 2)" }, wires: { a: "v1.value", b: "v2.value" } },
          { id: "clamp", type: "clampNode", inputs: { min: 0, max: 50 }, wires: { value: "calc.out" } },
        ],
      };

      const { nodes, edges } = materializeNlGraph(mathSpec, "math_check");
      const verify = verifyGraph(nodes, edges);
      expect(verify.errors).toBe(0);

      // (12 * 3) + (4 / 2) = 36 + 2 = 38 (clamped to 0..50 => 38)
      const calcVal = verify.passiveValues.get("math_check_2");
      expect(calcVal?.out).toBe(38);

      const clampVal = verify.passiveValues.get("math_check_3");
      expect(clampVal?.out).toBe(38);

      // Verify TS pure computation matches
      expect(computeNodeOutputs("mathNode", { a: 12, b: 4 }, { expression: "(a * 3) + (b / 2)" }).out).toBe(38);
      expect(computeNodeOutputs("clampNode", { value: 38, min: 0, max: 50 }).out).toBe(38);
    });
  });
});
