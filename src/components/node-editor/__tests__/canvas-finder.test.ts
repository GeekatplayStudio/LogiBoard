import { describe, it, expect, beforeEach } from "vitest";
import { useNodeEditorStore } from "../use-node-editor-store";

describe("Canvas Finder & Search Logic", () => {
  beforeEach(() => {
    useNodeEditorStore.setState({
      nodes: [
        {
          id: "n1",
          type: "constNum",
          position: { x: 100, y: 100 },
          data: {
            label: "Constant Number",
            type: "constNum",
            category: "Inputs",
            inputs: [],
            outputs: [{ id: "out", name: "value", type: "data", dataType: "number" }],
            config: { value: 42 },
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
            outputs: [{ id: "res", name: "result", type: "data", dataType: "number" }],
            config: { op: "+" },
            executionState: "idle",
          },
        },
        {
          id: "n3",
          type: "loggerNode",
          position: { x: 500, y: 100 },
          data: {
            label: "Logger Terminal",
            type: "loggerNode",
            category: "Outputs",
            inputs: [
              { id: "trig", name: "inTrigger", type: "trigger" },
              { id: "val", name: "value", type: "data", dataType: "any" },
            ],
            outputs: [],
            config: { prefix: "[Sensor]" },
            executionState: "idle",
          },
        },
      ],
      edges: [],
    });
  });

  it("filters canvas nodes by label query", () => {
    const nodes = useNodeEditorStore.getState().nodes;
    const q = "add";
    const matches = nodes.filter((n) => n.data.label.toLowerCase().includes(q));
    expect(matches.length).toBe(1);
    expect(matches[0].id).toBe("n2");
  });

  it("filters canvas nodes by type or config value", () => {
    const nodes = useNodeEditorStore.getState().nodes;

    // Search config value 42
    const numMatches = nodes.filter((n) => JSON.stringify(n.data.config).includes("42"));
    expect(numMatches.length).toBe(1);
    expect(numMatches[0].id).toBe("n1");

    // Search prefix [Sensor]
    const logMatches = nodes.filter((n) => JSON.stringify(n.data.config).includes("[Sensor]"));
    expect(logMatches.length).toBe(1);
    expect(logMatches[0].id).toBe("n3");
  });

  it("filters canvas nodes by input/output port names", () => {
    const nodes = useNodeEditorStore.getState().nodes;
    const trigMatches = nodes.filter((n) =>
      [...n.data.inputs, ...n.data.outputs].some((p) => p.name === "inTrigger")
    );
    expect(trigMatches.length).toBe(1);
    expect(trigMatches[0].id).toBe("n3");
  });
});
