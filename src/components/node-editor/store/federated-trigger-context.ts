import { StoreApi } from "zustand";
import { NodeEditorState } from "./types";
type Getter = StoreApi<NodeEditorState>["getState"];
type Setter = StoreApi<NodeEditorState>["setState"];

/** A graph-wide execution view; UI selection stays in its current dimension. */
export function federatedTriggerContext(get: Getter, set: Setter) {
  const read: Getter = () => {
    const state = get();
    const layers = state.layers.map((layer) => layer.id === state.activeLayerId
      ? { ...layer, nodes: state.nodes, edges: state.edges } : layer);
    const nodes = layers.flatMap((layer) => layer.nodes);
    const edges = layers.flatMap((layer) => layer.edges);
    return { ...state, activeLayerId: "__federated_execution__", nodes, edges, layers };
  };
  const write = ((update: Parameters<Setter>[0]) => {
    const patch = typeof update === "function" ? update(read()) : update;
    const { nodes, edges, layers: _layers, ...rest } = patch;
    void _layers;
    set((state) => {
      const patchNodes = (list: typeof state.nodes) => list.map((node) => nodes?.find((n) => n.id === node.id) ?? node);
      const patchEdges = (list: typeof state.edges) => list.map((edge) => edges?.find((e) => e.id === edge.id) ?? edge);
      return { ...rest, nodes: patchNodes(state.nodes), edges: patchEdges(state.edges),
        layers: state.layers.map((layer) => ({ ...layer, nodes: patchNodes(layer.id === state.activeLayerId ? state.nodes : layer.nodes),
          edges: patchEdges(layer.id === state.activeLayerId ? state.edges : layer.edges) })) };
    });
  }) as Setter;
  return { get: read, set: write };
}
