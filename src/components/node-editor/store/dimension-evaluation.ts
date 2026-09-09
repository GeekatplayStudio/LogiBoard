import { Node } from "@xyflow/react";
import { NodeData } from "@/types/nodes";
import { computeNodeOutputs } from "@/lib/execution-helpers";
import { Layer } from "./types";
import { combineDimensionValues } from "./graph-helpers";

export function evaluateDimensions(layers: Layer[]) {
  const nodes = layers.flatMap((layer) => layer.nodes);
  const edges = layers.flatMap((layer) => layer.edges);
  const results = new Map<string, Record<string, unknown>>();
  const visiting = new Set<string>();
  const inputsOf = (node: Node<NodeData>): Record<string, unknown> => Object.fromEntries(
    node.data.inputs.filter((port) => port.type !== "trigger").map((port) => {
      const edge = edges.find((e) => e.target === node.id && e.targetHandle === port.id);
      return [port.id, edge ? evaluate(edge.source)[edge.sourceHandle ?? ""] : port.value];
    }),
  );
  function evaluate(id: string): Record<string, unknown> {
    if (results.has(id)) return results.get(id)!;
    if (visiting.has(id)) throw new Error(`Data dependency cycle at ${id}`);
    const node = nodes.find((n) => n.id === id);
    if (!node) throw new Error(`Missing source node ${id}`);
    visiting.add(id);
    try {
      const config = node.data.config ?? {};
      let output: Record<string, unknown>;
      if (node.type === "layerInputNode") {
        const sources = layers.flatMap((layer) => layer.nodes.filter((source) => {
          if (source.type !== "layerOutputNode") return false;
          if (config.sourceLayerId && layer.id !== config.sourceLayerId) return false;
          if (config.sourceNodeId) return source.id === config.sourceNodeId;
          const channel = source.data.config?.channelName;
          return channel && [channel, `[${layer.name}] ${channel}`].includes(config.sourceChannel);
        }));
        if (sources.length !== 1) throw new Error(`Layer import ${id} requires one source; found ${sources.length}`);
        output = { value: evaluate(sources[0].id).value };
      } else {
        let inputs = inputsOf(node);
        if (config.isMultiDimensional && config.sharedId) {
          const instances = nodes.filter((n) => n.data.config?.sharedId === config.sharedId);
          const instanceInputs = instances.map(inputsOf);
          inputs = Object.fromEntries(Object.keys(inputs).map((key) => [key,
            combineDimensionValues(instanceInputs.map((values) => values[key])),
          ]));
        }
        output = computeNodeOutputs(node.type ?? "", inputs, config);
      }
      results.set(id, output);
      return output;
    } finally {
      visiting.delete(id);
    }
  }
  return { evaluate, results };
}
