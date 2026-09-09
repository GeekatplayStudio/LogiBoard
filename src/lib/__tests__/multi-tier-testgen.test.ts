import { describe, it, expect } from "vitest";
import { generateTestFile } from "../codegen/testgen";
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
        outputs: [{ id: "out", name: "value", type: "data", dataType: "number", value: 25 }],
        config: { value: 25 },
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
          { id: "a", name: "a", type: "data", dataType: "number" },
          { id: "b", name: "b", type: "data", dataType: "number" },
        ],
        outputs: [{ id: "res", name: "result", type: "data", dataType: "number", value: 35 }],
        config: { op: "+" },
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

describe("Multi-Tier Automated Test Generator", () => {
  it("generates 4-tier Vitest test suite for TypeScript target", () => {
    const { nodes, edges } = createMockGraph();
    const result = generateTestFile(nodes, edges, "typescript", "all");

    expect(result.target).toBe("typescript");
    expect(result.grammar).toBe("typescript");
    expect(result.code).toContain('import { describe, it, expect } from "vitest"');
    expect(result.code).toContain('Tier 1: Isolated Unit Tests');
    expect(result.code).toContain('Tier 2: Integration & Cascade Pipeline Tests');
    expect(result.code).toContain('Tier 3: End-to-End Execution Flow Tests');
    expect(result.code).toContain('Tier 4: Mutation Tests (Fault Injection)');
    expect(result.testCounts.unit).toBeGreaterThan(0);
    expect(result.testCounts.integration).toBeGreaterThan(0);
    expect(result.testCounts.e2e).toBeGreaterThan(0);
    expect(result.testCounts.mutation).toBeGreaterThan(0);
  });

  it("generates 4-tier Pytest test suite for Python target", () => {
    const { nodes, edges } = createMockGraph();
    const result = generateTestFile(nodes, edges, "python", "all");

    expect(result.target).toBe("python");
    expect(result.grammar).toBe("python");
    expect(result.code).toContain("import pytest");
    expect(result.code).toContain("TIER 1: ISOLATED UNIT TESTS");
    expect(result.code).toContain("TIER 2: INTEGRATION CASCADE TESTS");
    expect(result.code).toContain("TIER 3: END-TO-END EXECUTION FLOW");
    expect(result.code).toContain("TIER 4: MUTATION TESTS");
  });

  it("filters test generation specifically to individual tiers", () => {
    const { nodes, edges } = createMockGraph();

    // Only Unit tier
    const unitOnly = generateTestFile(nodes, edges, "typescript", "unit");
    expect(unitOnly.code).toContain("Tier 1: Isolated Unit Tests");
    expect(unitOnly.code).not.toContain("Tier 2: Integration");

    // Only Mutation tier
    const mutationOnly = generateTestFile(nodes, edges, "typescript", "mutation");
    expect(mutationOnly.code).toContain("Tier 4: Mutation Tests");
    expect(mutationOnly.code).not.toContain("Tier 1: Isolated Unit Tests");
  });
});
