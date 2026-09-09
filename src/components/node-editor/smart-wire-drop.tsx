"use client";

import React, { useMemo } from "react";
import { NODE_DEFINITIONS, type NodeDefinition } from "@/types/nodes";
import { getNodeIcon } from "@/lib/node-icons";
import { useNodeEditorStore } from "./use-node-editor-store";
import { Sparkles, X } from "lucide-react";

export interface WireDropState {
  sourceNodeId: string;
  sourceHandleId: string;
  position: { x: number; y: number };
  flowPosition: { x: number; y: number };
}

export default function SmartWireDrop({
  dropState,
  onClose,
}: {
  dropState: WireDropState | null;
  onClose: () => void;
}) {
  const nodes = useNodeEditorStore((s) => s.nodes);
  const addNode = useNodeEditorStore((s) => s.addNode);
  const onConnect = useNodeEditorStore((s) => s.onConnect);

  const sourceNode = useMemo(() => {
    if (!dropState) return null;
    return nodes.find((n) => n.id === dropState.sourceNodeId);
  }, [dropState, nodes]);

  const sourcePort = useMemo(() => {
    if (!sourceNode || !dropState) return null;
    return sourceNode.data.outputs.find((o) => o.id === dropState.sourceHandleId);
  }, [sourceNode, dropState]);

  const compatibleNodes = useMemo(() => {
    if (!sourcePort) return [];
    const isTrigger = sourcePort.type === "trigger";
    const dataType = sourcePort.dataType;

    const list: Array<{ def: NodeDefinition; targetPortId: string }> = [];

    for (const def of Object.values(NODE_DEFINITIONS)) {
      if (isTrigger) {
        const triggerIn = def.inputs.find((i) => i.type === "trigger");
        if (triggerIn) list.push({ def, targetPortId: triggerIn.id });
      } else {
        // Data socket matching: match exact data type or "any", or hybrid trigger
        const dataIn = def.inputs.find(
          (i) => i.type === "data" && (!i.dataType || i.dataType === dataType || i.dataType === "any")
        );
        if (dataIn) {
          list.push({ def, targetPortId: dataIn.id });
        } else if (["boolean", "number"].includes(dataType ?? "")) {
          const triggerIn = def.inputs.find((i) => i.type === "trigger");
          if (triggerIn) list.push({ def, targetPortId: triggerIn.id });
        }
      }
    }

    return list.slice(0, 12);
  }, [sourcePort]);

  if (!dropState || !sourcePort || compatibleNodes.length === 0) return null;

  const handleSelect = (nodeType: string, targetPortId: string) => {
    // 1. Add node at drop location
    addNode(nodeType, dropState.flowPosition.x, dropState.flowPosition.y);

    // 2. Connect wire automatically
    setTimeout(() => {
      const currentNodes = useNodeEditorStore.getState().nodes;
      const newNode = currentNodes[currentNodes.length - 1];
      if (newNode) {
        onConnect({
          source: dropState.sourceNodeId,
          sourceHandle: dropState.sourceHandleId,
          target: newNode.id,
          targetHandle: targetPortId,
        });
      }
      onClose();
    }, 50);
  };

  return (
    <div
      className="fixed z-50 bg-zinc-950/95 border border-zinc-800 rounded-xl shadow-2xl p-2 w-64 backdrop-blur-md animate-in fade-in zoom-in-95 duration-100"
      style={{
        left: Math.min(window.innerWidth - 270, Math.max(10, dropState.position.x)),
        top: Math.min(window.innerHeight - 320, Math.max(10, dropState.position.y)),
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-between px-2 py-1 mb-1 border-b border-zinc-900">
        <div className="flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span className="text-[11px] font-bold text-zinc-300">Quick Connect</span>
        </div>
        <button
          onClick={onClose}
          className="text-zinc-500 hover:text-zinc-300 p-0.5 rounded hover:bg-zinc-900"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="max-h-60 overflow-y-auto space-y-0.5 scrollbar-thin">
        {compatibleNodes.map(({ def, targetPortId }) => (
          <button
            key={`${def.type}-${targetPortId}`}
            onClick={() => handleSelect(def.type, targetPortId)}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-left text-xs text-zinc-300 hover:text-zinc-100 hover:bg-zinc-800/80 transition-colors"
          >
            <span className="text-zinc-400">{getNodeIcon(def.type, def.category, 14)}</span>
            <div className="flex-1 truncate">
              <span className="font-medium">{def.label}</span>
              <span className="text-[10px] text-zinc-500 block truncate leading-tight">
                {def.category}
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
