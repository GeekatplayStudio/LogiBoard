import { describe, expect, it } from "vitest";
import { Node } from "@xyflow/react";
import { NODE_DEFINITIONS, NodeData } from "@/types/nodes";
import { evaluateDimensions } from "@/components/node-editor/store/dimension-evaluation";
import { Layer } from "@/components/node-editor/store/types";
const node = (id: string, type: string, config = {}): Node<NodeData> => ({
  id, type, position: { x: 0, y: 0 }, data: structuredClone({ ...NODE_DEFINITIONS[type], config }),
});
const wire = (source: string, target: string, targetHandle: string, sourceHandle = "value") => ({
  id: `${source}-${target}-${targetHandle}`, source, target, sourceHandle, targetHandle,
});
describe("dimension execution workflows", () => {
  it.each([0, false, null, "hello", { score: 42 }])("passes %j through an inactive layer without stale import cache", (value) => {
    const source = node("export", "layerOutputNode", { channelName: "score" });
    source.data.inputs.find((p) => p.id === "value")!.value = value;
    const layers: Layer[] = [
      { id: "a", name: "Alpha", nodes: [source], edges: [] },
      { id: "b", name: "Beta", nodes: [node("import", "layerInputNode", { sourceNodeId: "export", lastImportedValue: 999 })], edges: [] },
    ];
    expect(evaluateDimensions(layers).evaluate("import").value).toEqual(value);
  });
  it("resolves dependencies independently of layer order", () => {
    const layers: Layer[] = [
      { id: "b", name: "Beta", nodes: [node("import", "layerInputNode", { sourceNodeId: "export" }), node("sum", "mathNode", { operation: "add" })], edges: [wire("import", "sum", "a")] },
      { id: "a", name: "Alpha", nodes: [node("number", "constNum", { value: 7 }), node("export", "layerOutputNode", { channelName: "n" })], edges: [wire("number", "export", "value")] },
    ];
    expect(evaluateDimensions(layers).evaluate("import").value).toBe(7);
  });
  it("rejects missing and ambiguous channels and cycles", () => {
    const source = node("export", "layerOutputNode", { channelName: "same" });
    const imported = node("import", "layerInputNode", { sourceChannel: "same" });
    const layer: Layer = { id: "a", name: "Alpha", nodes: [imported], edges: [] };
    expect(() => evaluateDimensions([layer]).evaluate("import")).toThrow("found 0");
    layer.nodes.push(source, { ...source, id: "other" });
    expect(() => evaluateDimensions([layer]).evaluate("import")).toThrow("found 2");
    imported.data.config = { sourceNodeId: "export" };
    layer.edges.push(wire("import", "export", "value"));
    expect(() => evaluateDimensions([layer]).evaluate("import")).toThrow("cycle");
  });
});


describe("store federation triggers", () => {
  it("rejects cyclic trigger wiring instead of waiting on its own queue", async () => {
    const { useNodeEditorStore: store } = await import("@/components/node-editor/use-node-editor-store");
    const nodes = [node("one", "gateNode"), node("two", "gateNode")];
    const edges = [wire("one", "two", "inTrigger", "outTrigger"), wire("two", "one", "inTrigger", "outTrigger")];
    store.setState({ layers: [{ id: "a", name: "Alpha", nodes, edges }], activeLayerId: "a", nodes, edges,
      stepDelayMs: 0, isPaused: false, dataTriggerState: {}, breakpoints: {} });
    await expect(store.getState().triggerNode("one", "outTrigger")).rejects.toThrow("cycle");
  });

  it("updates valid nodes even when an unrelated import has no source", async () => {
    const { useNodeEditorStore: store } = await import("@/components/node-editor/use-node-editor-store");
    const layers: Layer[] = [{ id: "a", name: "Alpha", nodes: [node("good", "constNum", { value: 9 }),
      node("orphan", "layerInputNode", { sourceNodeId: "missing" })], edges: [] }];
    store.setState({ layers, activeLayerId: "a", nodes: layers[0].nodes, edges: [], dataTriggerState: {} });
    store.getState().evaluateNode("good");
    expect(store.getState().nodes[0].data.outputs[0].value).toBe(9);
    expect(store.getState().nodes[1].data.executionState).toBe("error");
  });

  it("aggregates shared trigger parameters and broadcasts state", async () => {
    const { useNodeEditorStore: store } = await import("@/components/node-editor/use-node-editor-store");
    const first = node("first", "listAppendNode", { isMultiDimensional: true, sharedId: "list", list: [] });
    const second = node("second", "listAppendNode", { isMultiDimensional: true, sharedId: "list", list: [] });
    first.data.inputs.find((port) => port.id === "value")!.value = 2;
    second.data.inputs.find((port) => port.id === "value")!.value = 5;
    const layers: Layer[] = [
      { id: "a", name: "Alpha", nodes: [node("start", "triggerInput"), first], edges: [wire("start", "first", "inTrigger", "triggerOut")] },
      { id: "b", name: "Beta", nodes: [second], edges: [] },
    ];
    store.setState({ layers, activeLayerId: "a", nodes: layers[0].nodes, edges: layers[0].edges,
      stepDelayMs: 0, isPaused: false, dataTriggerState: {}, breakpoints: {} });
    await store.getState().triggerNode("start", "triggerOut");
    expect(store.getState().nodes.find((n) => n.id === "first")?.data.outputs.find((p) => p.id === "list")?.value).toEqual([7]);
    expect(store.getState().layers[1].nodes[0].data.outputs.find((p) => p.id === "list")?.value).toEqual([7]);
  });

  it("passes trigger across an inactive portal without changing selected layer", async () => {
    const { useNodeEditorStore: store } = await import("@/components/node-editor/use-node-editor-store");
    const source = node("export", "layerOutputNode", { channelName: "n" });
    source.data.inputs.find((port) => port.id === "value")!.value = 42;
    const layers: Layer[] = [
      { id: "a", name: "Alpha", nodes: [node("start", "triggerInput"), source], edges: [wire("start", "export", "inTrigger", "triggerOut")] },
      { id: "b", name: "Beta", nodes: [node("import", "layerInputNode", { sourceNodeId: "export", sourceLayerId: "a" }), node("counter", "counterNode", { count: 0 })], edges: [wire("import", "counter", "incTrigger", "outTrigger")] },
    ];
    store.setState({ layers, activeLayerId: "a", nodes: layers[0].nodes, edges: layers[0].edges,
      stepDelayMs: 0, isPaused: false, dataTriggerState: {}, breakpoints: {} });
    await store.getState().triggerNode("start", "triggerOut");
    expect(store.getState().activeLayerId).toBe("a");
    const remote = store.getState().layers[1].nodes;
    expect(remote.find((n) => n.id === "counter")?.data.config?.count).toBe(1);
    expect(remote.find((n) => n.id === "import")?.data.outputs.find((p) => p.id === "value")?.value).toBe(42);
  });
});
