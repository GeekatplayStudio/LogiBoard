import { describe, it, expect } from "vitest";
import { runGeneratedTestSuite } from "../test-runner";
import type { GraphNode } from "../codegen/types";
import type { Edge } from "@xyflow/react";

const createMockGraph = (): { nodes: GraphNode[]; edges: Edge[] } => {
  const nodes: GraphNode[] = [
    {
      id: "n1",
      type: "constNum",
      position: { x: 100, y: 100 },
      data: {
        label: "Constant Number",
        type: "constNum",
        category: "Inputs",
        inputs: [],
        outputs: [{ id: "out", name: "value", type: "data", dataType: "number", value: 10 }],
        config: { value: 10 },
        executionState: "idle",
      },
    },
    {
      id: "n2",
      type: "mathNode",
      position: { x: 300, y: 100 },
      data: {
        label: "Add Numbers",
        type: "mathNode",
        category: "Math & Compare",
        inputs: [
          { id: "a", name: "a", type: "data", dataType: "number", value: 10 },
          { id: "b", name: "b", type: "data", dataType: "number", value: 5 },
        ],
        outputs: [{ id: "res", name: "result", type: "data", dataType: "number", value: 15 }],
        config: { op: "+", b: 5 },
        executionState: "idle",
      },
    },
  ];

  const edges: Edge[] = [
    {
      id: "e1-2",
      source: "n1",
      sourceHandle: "out",
      target: "n2",
      targetHandle: "a",
    },
  ];

  return { nodes, edges };
};

describe("Interactive Live Test Runner", () => {
  it("executes all 4 test tiers and returns passing summary", async () => {
    const { nodes, edges } = createMockGraph();
    const summary = await runGeneratedTestSuite(nodes, edges, "all");

    expect(summary.total).toBeGreaterThanOrEqual(4);
    expect(summary.passed).toBe(summary.total);
    expect(summary.failed).toBe(0);
    expect(summary.durationMs).toBeGreaterThanOrEqual(0);
    expect(summary.mutationScore).toBe(100);
    expect(summary.mutantsKilled).toBeGreaterThan(0);
  });

  it("runs only unit test tier when requested", async () => {
    const { nodes, edges } = createMockGraph();
    const summary = await runGeneratedTestSuite(nodes, edges, "unit");

    expect(summary.results.every((r) => r.tier === "unit")).toBe(true);
    expect(summary.passed).toBeGreaterThan(0);
  });

  it("runs mutation test tier and kills all injected mutant faults", async () => {
    const { nodes, edges } = createMockGraph();
    const summary = await runGeneratedTestSuite(nodes, edges, "mutation");

    expect(summary.mutantsTotal).toBeGreaterThan(0);
    expect(summary.mutantsKilled).toBe(summary.mutantsTotal);
    expect(summary.mutationScore).toBe(100);
  });
});
