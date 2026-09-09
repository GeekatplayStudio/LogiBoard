import { describe, expect, it } from "vitest";
import { materializeNlGraph } from "../nl-apply";

describe("AI proposal parameter contracts", () => {
  it("rejects incorrect typed literals while retaining valid defaults", () => {
    const result = materializeNlGraph({ nodes: [{ id: "clamp", type: "clampNode",
      inputs: { value: "invalid", min: Infinity, enabled: "false", max: 12 } }] });
    const inputs = Object.fromEntries(result.nodes[0].data.inputs.map((p) => [p.id, p.value]));
    expect(inputs).toMatchObject({ value: 0, min: 0, max: 12, enabled: true });
    expect(result.problems).toHaveLength(3);
  });

  it("preserves null, false and nested values on any ports", () => {
    for (const value of [null, false, { a: [0, ""] }]) {
      const result = materializeNlGraph({ nodes: [{ type: "layerOutputNode", inputs: { value } }] });
      expect(result.nodes[0].data.inputs.find((p) => p.id === "value")?.value).toEqual(value);
      expect(result.problems).toEqual([]);
    }
  });

  it("remaps a consumer-first portal source to its materialized export id", () => {
    const result = materializeNlGraph({ nodes: [
      { id: "consumer", type: "layerInputNode", config: { sourceNodeId: "producer" } },
      { id: "producer", type: "layerOutputNode", inputs: { value: 42 } },
    ] }, "audit");
    expect(result.nodes[0].data.config?.sourceNodeId).toBe("audit_1");
    expect(result.problems).toEqual([]);
  });

  it("reports invalid portal targets instead of silently resolving another node", () => {
    const result = materializeNlGraph({ nodes: [
      { id: "consumer", type: "layerInputNode", config: { sourceNodeId: "number" } },
      { id: "number", type: "constNum" },
    ] });
    expect(result.problems.join(" ")).toContain("not an export");
  });

  it("rejects duplicate node ids and their wires", () => {
    const result = materializeNlGraph({ nodes: [
      { id: "source", type: "constNum" }, { id: "target", type: "loggerNode" },
      { id: "target", type: "loggerNode", wires: { value: "source.value" } },
    ] });
    expect(result.nodes).toHaveLength(2);
    expect(result.edges).toHaveLength(0);
    expect(result.problems.join(" ")).toContain("Duplicate node id");
  });

  it("deduplicates edges and rejects competing data sources", () => {
    const result = materializeNlGraph({ nodes: [
      { id: "one", type: "constNum" }, { id: "two", type: "constNum" },
      { id: "sink", type: "loggerNode", wires: { value: "one.value" } },
    ], edges: [
      { source: "one", sourceHandle: "value", target: "sink", targetHandle: "value" },
      { source: "two", sourceHandle: "value", target: "sink", targetHandle: "value" },
    ] });
    expect(result.edges).toHaveLength(1);
    expect(result.problems.join(" ")).toContain("multiple data sources");
  });

  it("wires index-addressed nodes without explicit ids", () => {
    const result = materializeNlGraph({ nodes: [
      { type: "constNum" }, { type: "loggerNode", wires: { value: "0.value" } },
    ] });
    expect(result.edges).toHaveLength(1);
    expect(result.edges[0].target).toBe(result.nodes[1].id);
  });
});
