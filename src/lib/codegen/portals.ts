import type { Edge } from "@xyflow/react";
import type { GraphNode } from "./types";

export function portalSource(nodes: GraphNode[], imported: GraphNode): GraphNode | undefined {
  const config = imported.data.config ?? {};
  const channel = String(config.sourceChannel ?? "").replace(/^\[[^\]]+\]\s*/, "");
  const matches = nodes.filter((node) => node.type === "layerOutputNode" &&
    (config.sourceNodeId ? node.id === config.sourceNodeId : channel && node.data.config?.channelName === channel));
  return matches.length === 1 ? matches[0] : undefined;
}

export function withPortalEdges(nodes: GraphNode[], edges: Edge[]): { edges: Edge[]; warnings: string[] } {
  const result = [...edges];
  const warnings: string[] = [];
  for (const imported of nodes.filter((node) => node.type === "layerInputNode")) {
    const source = portalSource(nodes, imported);
    if (!source) {
      warnings.push(`Layer import ${imported.id}: missing or ambiguous exporter in supplied graph; include all referenced layers.`);
      continue;
    }
    if (!result.some((edge) => edge.source === source.id && edge.sourceHandle === "outTrigger" &&
        edge.target === imported.id && edge.targetHandle === "inTrigger")) {
      result.push({ id: `portal-trigger:${imported.id}`, source: source.id, sourceHandle: "outTrigger",
        target: imported.id, targetHandle: "inTrigger" });
    }
  }
  return { edges: result, warnings };
}
