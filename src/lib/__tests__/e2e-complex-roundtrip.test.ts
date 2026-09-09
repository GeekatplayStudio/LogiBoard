import { describe, it, expect } from "vitest";
import { materializeNlGraph, type NlGraphSpec } from "../nl-apply";
import { verifyGraph } from "../graph-verify";
import { generateCode } from "../codegen";
import { parseAndLoad } from "../serialization";
import * as fs from "fs";
import * as path from "path";

describe("End-to-End Multi-Complexity Logic Round-Trip & Code Parity", () => {
  describe("Level 1: Mathematical & Relational Calculation Pipeline", () => {
    const level1Spec: NlGraphSpec = {
      nodes: [
        { id: "a", type: "constNum", config: { value: 25 } },
        { id: "b", type: "constNum", config: { value: 75 } },
        { id: "calc", type: "mathNode", config: { expression: "(a * 2) + (b / 3)" }, wires: { a: "a.value", b: "b.value" } },
        { id: "mapped", type: "mapRangeNode", inputs: { inMin: 0, inMax: 100, outMin: 0, outMax: 1 }, wires: { value: "calc.out" } },
        { id: "chk", type: "compareNode", config: { op: ">=" }, inputs: { b: 0.5 }, wires: { a: "mapped.out" } },
      ],
    };

    it("verifies full cycle: Spec -> Graph -> Codegen -> JSON -> Reload -> Parity", () => {
      // 1. Initial Materialization
      const initial = materializeNlGraph(level1Spec, "lvl1_orig");
      expect(initial.problems).toHaveLength(0);
      const verify1 = verifyGraph(initial.nodes, initial.edges);
      expect(verify1.errors).toBe(0);

      // (25 * 2) + (75 / 3) = 50 + 25 = 75 -> mapRange(75, 0, 100, 0, 1) = 0.75 -> 0.75 >= 0.5 = true
      const calcVal1 = verify1.passiveValues.get("lvl1_orig_2");
      expect(calcVal1?.out).toBe(75);
      const mapVal1 = verify1.passiveValues.get("lvl1_orig_3");
      expect(mapVal1?.out).toBe(0.75);
      const chkVal1 = verify1.passiveValues.get("lvl1_orig_4");
      expect(chkVal1?.out).toBe(true);

      // 2. Generate Target Codes
      const py1 = generateCode(initial.nodes, initial.edges, "python");
      const ts1 = generateCode(initial.nodes, initial.edges, "typescript");
      const cpp1 = generateCode(initial.nodes, initial.edges, "cpp");

      // 3. Serialize to JSON string
      const serializedJson = JSON.stringify({ nodes: initial.nodes, edges: initial.edges }, null, 2);

      // 4. Deserialize & Reload
      const reloaded = parseAndLoad(serializedJson);
      expect(reloaded.nodes).toHaveLength(initial.nodes.length);
      expect(reloaded.edges).toHaveLength(initial.edges.length);

      // 5. Verify Reloaded Graph Calculations Match Original
      const verify2 = verifyGraph(reloaded.nodes, reloaded.edges);
      expect(verify2.errors).toBe(0);
      expect(verify2.passiveValues.get("lvl1_orig_2")?.out).toBe(75);
      expect(verify2.passiveValues.get("lvl1_orig_3")?.out).toBe(0.75);
      expect(verify2.passiveValues.get("lvl1_orig_4")?.out).toBe(true);

      // 6. Verify Re-generated Code Matches Original Bit-for-Bit
      const py2 = generateCode(reloaded.nodes, reloaded.edges, "python");
      const ts2 = generateCode(reloaded.nodes, reloaded.edges, "typescript");
      const cpp2 = generateCode(reloaded.nodes, reloaded.edges, "cpp");

      expect(py2.code).toBe(py1.code);
      expect(ts2.code).toBe(ts1.code);
      expect(cpp2.code).toBe(cpp1.code);
    });
  });

  describe("Level 2: Async Loop, Stateful Counter & Branching", () => {
    const level2Spec: NlGraphSpec = {
      nodes: [
        { id: "trig", type: "triggerInput" },
        { id: "stepDelay", type: "delayNode", inputs: { delayMs: 50 }, wires: { inTrigger: "trig.triggerOut" } },
        { id: "loop", type: "forLoopNode", inputs: { count: 5 }, wires: { inTrigger: "stepDelay.outTrigger" } },
        { id: "counter", type: "counterNode", wires: { incTrigger: "loop.loopBody" } },
        { id: "limit", type: "constNum", config: { value: 4 } },
        { id: "cmp", type: "compareNode", config: { op: ">" }, wires: { a: "counter.count", b: "limit.value" } },
        { id: "branch", type: "ifElseTrigger", wires: { inTrigger: "loop.done", condition: "cmp.out" } },
        { id: "logSuccess", type: "loggerNode", wires: { inTrigger: "branch.onTrue" } },
      ],
    };

    it("verifies round-trip fidelity for stateful loops, triggers, and branches", () => {
      const orig = materializeNlGraph(level2Spec, "lvl2_orig");
      expect(orig.problems).toHaveLength(0);
      const verifyOrig = verifyGraph(orig.nodes, orig.edges);
      expect(verifyOrig.errors).toBe(0);

      const pyOrig = generateCode(orig.nodes, orig.edges, "python");
      const tsOrig = generateCode(orig.nodes, orig.edges, "typescript");

      // Serialize & reload
      const json = JSON.stringify({ nodes: orig.nodes, edges: orig.edges });
      const reloaded = parseAndLoad(json);

      const pyReload = generateCode(reloaded.nodes, reloaded.edges, "python");
      const tsReload = generateCode(reloaded.nodes, reloaded.edges, "typescript");

      expect(pyReload.code).toBe(pyOrig.code);
      expect(tsReload.code).toBe(tsOrig.code);
    });
  });

  describe("Level 3: Multi-Domain String Tokenizer, List Analytics & Neural Synapse", () => {
    const level3Spec: NlGraphSpec = {
      nodes: [
        { id: "textFeed", type: "constString", config: { value: "100,200,300,400" } },
        { id: "split", type: "splitTextNode", inputs: { delimiter: "," }, wires: { text: "textFeed.value" } },
        { id: "stats", type: "listStatsNode", config: { op: "avg" }, wires: { list: "split.list" } },
        { id: "synapse", type: "synapseNode", config: { weight: 0.5, inhibitory: false }, wires: { in: "stats.out" } },
        { id: "threshold", type: "thresholdNeuron", config: { mode: "above" }, inputs: { threshold: 100 }, wires: { value: "synapse.out" } },
        { id: "tpl", type: "templateNode", config: { template: "Processed signal: {a}" }, wires: { a: "threshold.out" } },
      ],
    };

    it("verifies exact computation resolution and code preservation through reload", () => {
      const orig = materializeNlGraph(level3Spec, "lvl3_orig");
      const verifyOrig = verifyGraph(orig.nodes, orig.edges);
      expect(verifyOrig.errors).toBe(0);

      // (100+200+300+400)/4 = 250 -> 250 * 0.5 = 125 -> 125 > 100 => thresholdNeuron out = 125
      expect(verifyOrig.passiveValues.get("lvl3_orig_2")?.out).toBe(250);
      expect(verifyOrig.passiveValues.get("lvl3_orig_3")?.out).toBe(125);
      expect(verifyOrig.passiveValues.get("lvl3_orig_4")?.out).toBe(125);
      expect(verifyOrig.passiveValues.get("lvl3_orig_5")?.out).toBe("Processed signal: 125");

      const pyOrig = generateCode(orig.nodes, orig.edges, "python");
      const goOrig = generateCode(orig.nodes, orig.edges, "go");

      const json = JSON.stringify({ nodes: orig.nodes, edges: orig.edges });
      const reloaded = parseAndLoad(json);
      const verifyReload = verifyGraph(reloaded.nodes, reloaded.edges);

      expect(verifyReload.passiveValues.get("lvl3_orig_5")?.out).toBe("Processed signal: 125");
      expect(generateCode(reloaded.nodes, reloaded.edges, "python").code).toBe(pyOrig.code);
      expect(generateCode(reloaded.nodes, reloaded.edges, "go").code).toBe(goOrig.code);
    });
  });

  describe("Level 4: Extremely Complex Omniverse Pipeline Workflow File", () => {
    it("loads and parses demo/workflows/extremely-complex-omniverse-pipeline.json from disk", () => {
      const filePath = path.resolve(process.cwd(), "demo/workflows/extremely-complex-omniverse-pipeline.json");
      expect(fs.existsSync(filePath)).toBe(true);

      const rawJson = fs.readFileSync(filePath, "utf-8");
      const parsedFlow = parseAndLoad(rawJson);

      expect(parsedFlow.nodes.length).toBe(16);
      expect(parsedFlow.edges.length).toBe(15);

      // Verify Graph Dry-Run on the loaded complex flow
      const verify = verifyGraph(parsedFlow.nodes, parsedFlow.edges);
      expect(verify.errors).toBe(0);

      // Verify intermediate mathematical, string, and list values
      const calibOut = verify.passiveValues.get("node_formula_calib");
      expect(calibOut?.out).toBe(86); // 84.6 + 1.4 = 86.0

      const clampOut = verify.passiveValues.get("node_clamp_temp");
      expect(clampOut?.out).toBe(86); // clamped 0..120 => 86

      const compareOut = verify.passiveValues.get("node_compare_overheat");
      expect(compareOut?.out).toBe(true); // 86 > 80 => true

      const synapseOut = verify.passiveValues.get("node_synapse");
      expect(synapseOut?.out).toBe(107.5); // 86 * 1.25 = 107.5

      const joinOut = verify.passiveValues.get("node_join_telemetry");
      expect(joinOut?.out).toBe("node-1:86 | node-2:91 | node-3:86 | node-4:74");

      // Verify multi-target code generation
      const pyCode = generateCode(parsedFlow.nodes, parsedFlow.edges, "python");
      expect(pyCode.code).toContain("import math, random, re, time, json, urllib.request");
      expect(pyCode.code).toContain("forloop_1_index = 0");
      expect(pyCode.code).toContain("counter_1_count = 0");
      expect(pyCode.code).toContain("if compare_1_out:");
      expect(pyCode.code).toContain("counter_1_count = counter_1_count + 1");

      const cppCode = generateCode(parsedFlow.nodes, parsedFlow.edges, "cpp");
      expect(cppCode.code).toContain("#include <iostream>");
      expect(cppCode.code).toContain("if (compare_1_out)");
      expect(cppCode.code).toContain("int main() { main_flow(); return 0; }");

      const tsCode = generateCode(parsedFlow.nodes, parsedFlow.edges, "typescript");
      expect(tsCode.code).toContain("async function run_trigger_1()");
      expect(tsCode.code).toContain("main();");

      // Test Full Save -> Reload Roundtrip
      const savedAgain = JSON.stringify({ nodes: parsedFlow.nodes, edges: parsedFlow.edges }, null, 2);
      const reloadedAgain = parseAndLoad(savedAgain);

      expect(reloadedAgain.nodes).toHaveLength(16);
      expect(reloadedAgain.edges).toHaveLength(15);

      const verifyAgain = verifyGraph(reloadedAgain.nodes, reloadedAgain.edges);
      expect(verifyAgain.errors).toBe(0);
      expect(verifyAgain.passiveValues.get("node_formula_calib")?.out).toBe(86);
      expect(verifyAgain.passiveValues.get("node_synapse")?.out).toBe(107.5);

      // Bit-for-bit identical code emission after reload
      expect(generateCode(reloadedAgain.nodes, reloadedAgain.edges, "python").code).toBe(pyCode.code);
      expect(generateCode(reloadedAgain.nodes, reloadedAgain.edges, "cpp").code).toBe(cppCode.code);
      expect(generateCode(reloadedAgain.nodes, reloadedAgain.edges, "typescript").code).toBe(tsCode.code);
    });
  });
});
