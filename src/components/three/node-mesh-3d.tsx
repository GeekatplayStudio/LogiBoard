"use client";

import React, { useMemo } from "react";
import { Html } from "@react-three/drei";
import { Node } from "@xyflow/react";
import { NodeData } from "@/types/nodes";
import { MUTED_COLORS } from "@/lib/node-styles";
import { useNodeEditorStore } from "../node-editor/use-node-editor-store";

interface NodeMesh3DProps {
  node: Node<NodeData>;
  position: [number, number, number];
  layerName?: string;
  selected?: boolean;
}

const CATEGORY_MAP: Record<string, string> = {
  // Inputs
  triggerInput: MUTED_COLORS.blue,
  constNum: MUTED_COLORS.blue,
  constBool: MUTED_COLORS.blue,
  constString: MUTED_COLORS.blue,
  sliderInput: MUTED_COLORS.blue,
  textAreaInput: MUTED_COLORS.blue,
  currentTimeNode: MUTED_COLORS.blue,
  layerInputNode: MUTED_COLORS.purple,

  // Logic
  andGate: MUTED_COLORS.teal,
  orGate: MUTED_COLORS.teal,
  notGate: MUTED_COLORS.teal,
  xorGate: MUTED_COLORS.teal,
  xnorGate: MUTED_COLORS.teal,
  toggleNode: MUTED_COLORS.teal,
  latchNode: MUTED_COLORS.teal,

  // Math & Compare
  compareNode: MUTED_COLORS.amber,
  expressionNode: MUTED_COLORS.amber,
  mathNode: MUTED_COLORS.amber,
  clampNode: MUTED_COLORS.amber,
  lerpNode: MUTED_COLORS.amber,
  roundToNode: MUTED_COLORS.amber,

  // Data & Text
  filterNode: MUTED_COLORS.emerald,
  stringOpNode: MUTED_COLORS.emerald,
  replaceTextNode: MUTED_COLORS.emerald,
  templateNode: MUTED_COLORS.emerald,
  jsonStringifyNode: MUTED_COLORS.emerald,

  // Control Flow
  ifElseTrigger: MUTED_COLORS.purple,
  condValue: MUTED_COLORS.purple,
  delayNode: MUTED_COLORS.purple,

  // Outputs
  loggerNode: MUTED_COLORS.rose,
  textOutputNode: MUTED_COLORS.rose,
  gaugeNode: MUTED_COLORS.rose,
  layerOutputNode: MUTED_COLORS.cyan,
};

export function NodeMesh3D({
  node,
  position,
  layerName,
  selected = false,
}: NodeMesh3DProps) {
  const evaluateNode = useNodeEditorStore((s) => s.evaluateNode);

  const executionState = node.data.executionState;
  const running = executionState === "running";
  const error = executionState === "error";
  const success = executionState === "success";

  const catColor = CATEGORY_MAP[node.type || ""] || MUTED_COLORS.teal;

  const ledColor = error
    ? MUTED_COLORS.red
    : running
    ? MUTED_COLORS.amber
    : success
    ? MUTED_COLORS.emerald
    : "#475569";

  const label = node.data.label || node.type || "Node";
  const subType = node.type || "";

  // Extract preview value if present
  const outputPreview = useMemo(() => {
    if (node.type === "layerOutputNode") {
      return node.data.config?.channelName;
    }
    if (node.type === "layerInputNode") {
      return node.data.config?.sourceChannel;
    }
    const val = node.data.outputs?.[0]?.value ?? node.data.config?.value;
    if (val !== undefined && val !== null) {
      if (typeof val === "object") return "{...}";
      return String(val);
    }
    return null;
  }, [node]);

  return (
    <group
      position={position}
      onClick={(e) => {
        e.stopPropagation();
        evaluateNode(node.id);
      }}
    >
      {/* Sleek Slim Glass Card Body */}
      <mesh>
        <boxGeometry args={[1.7, 0.8, 0.06]} />
        <meshStandardMaterial
          color={selected ? "#1e293b" : "#0f172a"}
          roughness={0.15}
          metalness={0.4}
          transparent
          opacity={selected ? 0.95 : 0.85}
        />
      </mesh>

      {/* Top Accent Band */}
      <mesh position={[0, 0.38, 0.035]}>
        <boxGeometry args={[1.68, 0.04, 0.02]} />
        <meshStandardMaterial
          color={catColor}
          emissive={catColor}
          emissiveIntensity={0.5}
        />
      </mesh>

      {/* Status LED Pin */}
      <mesh position={[-0.72, 0.24, 0.04]}>
        <sphereGeometry args={[0.04, 12, 12]} />
        <meshStandardMaterial
          color={ledColor}
          emissive={ledColor}
          emissiveIntensity={running || success || error ? 1.0 : 0.2}
        />
      </mesh>

      {/* Input Port Dot (Left) */}
      <mesh position={[-0.86, 0, 0]}>
        <sphereGeometry args={[0.035, 10, 10]} />
        <meshStandardMaterial color={MUTED_COLORS.blue} emissive={MUTED_COLORS.blue} emissiveIntensity={0.4} />
      </mesh>

      {/* Output Port Dot (Right) */}
      <mesh position={[0.86, 0, 0]}>
        <sphereGeometry args={[0.035, 10, 10]} />
        <meshStandardMaterial color={MUTED_COLORS.amber} emissive={MUTED_COLORS.amber} emissiveIntensity={0.4} />
      </mesh>

      {/* Crisp Glassmorphic HTML Node Surface */}
      <Html
        position={[0, 0, 0.04]}
        center
        distanceFactor={14}
        className="pointer-events-none select-none"
      >
        <div
          className={`flex flex-col justify-between w-36 px-2.5 py-1.5 rounded-lg backdrop-blur-md transition-all duration-150 ${
            selected
              ? "bg-slate-900/95 border border-cyan-500/80 shadow-[0_0_14px_rgba(56,189,248,0.25)]"
              : "bg-slate-950/85 border border-slate-800/90 shadow-xl"
          }`}
        >
          <div className="flex items-center justify-between w-full">
            <span className="text-[10px] font-bold text-zinc-100 truncate w-full tracking-tight">
              {label}
            </span>
          </div>

          <div className="flex items-center justify-between w-full mt-0.5 text-[8px] font-mono">
            <span className="truncate max-w-[65px]" style={{ color: catColor }}>
              {subType}
            </span>
            {outputPreview ? (
              <span className="text-zinc-300 font-semibold truncate max-w-[55px] bg-slate-900 px-1 py-0.2 rounded border border-slate-800">
                {outputPreview}
              </span>
            ) : layerName ? (
              <span className="text-zinc-500 text-[7px] truncate max-w-[50px]">
                {layerName}
              </span>
            ) : null}
          </div>
        </div>
      </Html>
    </group>
  );
}
