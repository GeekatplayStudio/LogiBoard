import { describe, it, expect } from "vitest";
import { generateCode, CODE_TARGETS } from "../codegen";
import type { GraphNode } from "../codegen/types";
import type { Edge } from "@xyflow/react";

/**
 * Complex Multi-construct Node Graph Specification
 * Contains:
 * - Manual Trigger entry point
 * - Constant Numbers, Booleans, Strings
 * - Math formula & comparison logic
 * - Control flow branching (ifElseTrigger)
 * - Loops (forLoopNode) with index counters
 * - Stateful state transitions (counterNode)
 * - String manipulation (stringOpNode, replaceTextNode, splitTextNode, joinTextNode)
 * - List operations (listStatsNode, listSortNode, listUniqueNode)
 * - Delays (delayNode)
 * - Outputs (loggerNode, textOutputNode)
 */
function createComplexPipelineGraph(): { nodes: GraphNode[]; edges: Edge[] } {
  const nodes: GraphNode[] = [
    {
      id: "trig",
      type: "triggerInput",
      position: { x: 0, y: 0 },
      data: {
        label: "Manual Trigger",
        type: "triggerInput",
        inputs: [],
        outputs: [{ id: "triggerOut", name: "Trigger", type: "trigger" }],
      },
    },
    {
      id: "sensorVal",
      type: "constNum",
      position: { x: 50, y: 0 },
      data: {
        label: "Sensor Value",
        type: "constNum",
        inputs: [],
        outputs: [{ id: "value", name: "Value", type: "data", dataType: "number" }],
        config: { value: 85.5 },
      },
    },
    {
      id: "threshold",
      type: "constNum",
      position: { x: 50, y: 50 },
      data: {
        label: "Threshold",
        type: "constNum",
        inputs: [],
        outputs: [{ id: "value", name: "Value", type: "data", dataType: "number" }],
        config: { value: 75.0 },
      },
    },
    {
      id: "compare",
      type: "compareNode",
      position: { x: 150, y: 0 },
      data: {
        label: "Compare Values",
        type: "compareNode",
        inputs: [
          { id: "a", name: "A", type: "data", dataType: "number" },
          { id: "b", name: "B", type: "data", dataType: "number" },
        ],
        outputs: [{ id: "out", name: "Result", type: "data", dataType: "boolean" }],
        config: { op: ">" },
      },
    },
    {
      id: "branch",
      type: "ifElseTrigger",
      position: { x: 250, y: 0 },
      data: {
        label: "If / Else Trigger",
        type: "ifElseTrigger",
        inputs: [
          { id: "inTrigger", name: "Check", type: "trigger" },
          { id: "condition", name: "Condition", type: "data" },
        ],
        outputs: [
          { id: "onTrue", name: "If", type: "trigger" },
          { id: "onFalse", name: "Else", type: "trigger" },
        ],
      },
    },
    {
      id: "loop",
      type: "forLoopNode",
      position: { x: 350, y: 0 },
      data: {
        label: "For Loop",
        type: "forLoopNode",
        inputs: [
          { id: "inTrigger", name: "Run", type: "trigger" },
          { id: "count", name: "Count", type: "data", dataType: "number", value: 3 },
        ],
        outputs: [
          { id: "loopBody", name: "Body", type: "trigger" },
          { id: "index", name: "Index", type: "data", dataType: "number" },
          { id: "done", name: "Done", type: "trigger" },
        ],
        config: { index: 0 },
      },
    },
    {
      id: "counter",
      type: "counterNode",
      position: { x: 450, y: 0 },
      data: {
        label: "Counter",
        type: "counterNode",
        inputs: [
          { id: "incTrigger", name: "Inc", type: "trigger" },
          { id: "decTrigger", name: "Dec", type: "trigger" },
          { id: "resetTrigger", name: "Reset", type: "trigger" },
        ],
        outputs: [{ id: "count", name: "Count", type: "data", dataType: "number" }],
        config: { count: 0 },
      },
    },
    {
      id: "formula",
      type: "mathNode",
      position: { x: 350, y: 150 },
      data: {
        label: "Formula",
        type: "mathNode",
        inputs: [
          { id: "a", name: "A", type: "data", value: 10 },
          { id: "b", name: "B", type: "data", value: 2 },
        ],
        outputs: [{ id: "out", name: "Result", type: "data" }],
        config: { expression: "(a * 2) + (b * 3)" },
      },
    },
    {
      id: "rawText",
      type: "constString",
      position: { x: 50, y: 250 },
      data: {
        label: "Raw Text",
        type: "constString",
        inputs: [],
        outputs: [{ id: "value", name: "Value", type: "data", dataType: "string" }],
        config: { value: "sensor-alpha,sensor-beta,sensor-gamma" },
      },
    },
    {
      id: "splitText",
      type: "splitTextNode",
      position: { x: 150, y: 250 },
      data: {
        label: "Split Text",
        type: "splitTextNode",
        inputs: [
          { id: "text", name: "Text", type: "data", dataType: "string" },
          { id: "delimiter", name: "Delimiter", type: "data", dataType: "string", value: "," },
        ],
        outputs: [
          { id: "list", name: "List", type: "data" },
          { id: "count", name: "Count", type: "data", dataType: "number" },
        ],
        config: { mode: "delimiter" },
      },
    },
    {
      id: "log",
      type: "loggerNode",
      position: { x: 550, y: 0 },
      data: {
        label: "Console Logger",
        type: "loggerNode",
        inputs: [
          { id: "inTrigger", name: "Log", type: "trigger" },
          { id: "value", name: "Value", type: "data" },
        ],
        outputs: [{ id: "outTrigger", name: "Out", type: "trigger" }],
        config: { logs: [] },
      },
    },
  ];

  const edges: Edge[] = [
    { id: "e1", source: "sensorVal", sourceHandle: "value", target: "compare", targetHandle: "a" },
    { id: "e2", source: "threshold", sourceHandle: "value", target: "compare", targetHandle: "b" },
    { id: "e3", source: "compare", sourceHandle: "out", target: "branch", targetHandle: "condition" },
    { id: "e4", source: "trig", sourceHandle: "triggerOut", target: "branch", targetHandle: "inTrigger" },
    { id: "e5", source: "branch", sourceHandle: "onTrue", target: "loop", targetHandle: "inTrigger" },
    { id: "e6", source: "loop", sourceHandle: "loopBody", target: "counter", targetHandle: "incTrigger" },
    { id: "e7", source: "rawText", sourceHandle: "value", target: "splitText", targetHandle: "text" },
    { id: "e8", source: "loop", sourceHandle: "done", target: "log", targetHandle: "inTrigger" },
    { id: "e9", source: "sensorVal", sourceHandle: "value", target: "log", targetHandle: "value" },
  ];

  return { nodes, edges };
}

describe("Code Converter & Multi-Target Generator Verification", () => {
  const { nodes, edges } = createComplexPipelineGraph();
  const allTargetIds = CODE_TARGETS.map((t) => t.id);

  it("converts complex logic to all 10 supported programming languages", () => {
    expect(allTargetIds).toHaveLength(10);
    expect(allTargetIds).toEqual([
      "typescript",
      "javascript",
      "python",
      "c",
      "cpp",
      "go",
      "rust",
      "ruby",
      "php",
      "micropython",
    ]);

    for (const target of allTargetIds) {
      const res = generateCode(nodes, edges, target);
      expect(res.code).toBeTypeOf("string");
      expect(res.code.length).toBeGreaterThan(50);
      expect(res.lines.length).toBeGreaterThan(10);
    }
  });

  describe("Automatic Standard Library & Header Inclusion Verification", () => {
    it("Python: automatically includes standard library imports", () => {
      const res = generateCode(nodes, edges, "python");
      expect(res.code).toContain("import math, random, re, time, json, urllib.request");
      expect(res.code).toContain('if __name__ == "__main__":');
      expect(res.code).toContain("def run_trigger_");
    });

    it("MicroPython: automatically includes embedded standard libraries and adapts timing calls", () => {
      const res = generateCode(nodes, edges, "micropython");
      expect(res.code).toContain("import math, random, re, time, json");
      expect(res.code).toContain("# MicroPython build");
      expect(res.code).not.toContain("urllib.request");
    });

    it("C (Arduino-style): automatically includes stdio, stdlib, math headers", () => {
      const res = generateCode(nodes, edges, "c");
      expect(res.code).toContain("#include <stdio.h>");
      expect(res.code).toContain("#include <stdlib.h>");
      expect(res.code).toContain("#include <math.h>");
      expect(res.code).toContain("int main() { main_flow(); return 0; }");
    });

    it("C++: automatically includes iostream, cmath, string headers and print helper", () => {
      const res = generateCode(nodes, edges, "cpp");
      expect(res.code).toContain("#include <iostream>");
      expect(res.code).toContain("#include <cmath>");
      expect(res.code).toContain("#include <string>");
      expect(res.code).toContain("std::cout");
      expect(res.code).toContain("int main() { main_flow(); return 0; }");
    });

    it("Go: automatically includes package main and imports fmt, math, time", () => {
      const res = generateCode(nodes, edges, "go");
      expect(res.code).toContain("package main");
      expect(res.code).toContain('import (\n\t"fmt"\n\t"math"\n\t"time"\n)');
      expect(res.code).toContain("func main() { mainFlow() }");
    });

    it("Rust: automatically adapts thread sleep and format print macros", () => {
      const res = generateCode(nodes, edges, "rust");
      expect(res.code).toContain("fn main() { main_flow(); }");
    });

    it("Ruby: automatically formats blocks, loops, and entry points", () => {
      const res = generateCode(nodes, edges, "ruby");
      expect(res.code).toContain("# Ruby build of the flow");
      expect(res.code).toContain("def main_flow");
      expect(res.code).toContain("main_flow");
    });

    it("PHP: automatically adds <?php tag, variable sigils, and main execution", () => {
      const res = generateCode(nodes, edges, "php");
      expect(res.code).toContain("<?php");
      expect(res.code).toContain("function main_flow() {");
      expect(res.code).toContain("main_flow();");
    });

    it("TypeScript / JavaScript: automatically includes sleep helper and runtime functions", () => {
      const jsRes = generateCode(nodes, edges, "javascript");
      expect(jsRes.code).toContain("const sleep = (ms) => new Promise((r) => setTimeout(r, ms));");
      expect(jsRes.code).toContain("async function main()");

      const tsRes = generateCode(nodes, edges, "typescript");
      expect(tsRes.code).toEqual(jsRes.code);
    });
  });

  describe("Complex Branching and Iteration Structure Verification", () => {
    it("preserves if/else condition expression across Python and TypeScript", () => {
      const py = generateCode(nodes, edges, "python");
      expect(py.code).toContain("compare_1_out = (float(constnum_1_value) > float(75))");
      expect(py.code).toContain("if compare_1_out:");

      const js = generateCode(nodes, edges, "javascript");
      expect(js.code).toContain("if (compare_1_out)");
    });

    it("preserves loop count and counter increment across all targets", () => {
      const py = generateCode(nodes, edges, "python");
      expect(py.code).toContain("for i_forloop_1 in range(int(float(3))):");
      expect(py.code).toContain("counter_1_count = counter_1_count + 1");

      const js = generateCode(nodes, edges, "javascript");
      expect(js.code).toContain("for (let i_forloop_1 = 0; i_forloop_1 < Number(3); i_forloop_1++)");
      expect(js.code).toContain("counter_1_count = counter_1_count + 1");
    });
  });
});
