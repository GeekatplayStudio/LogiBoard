"use client";

import React, { useMemo, useState, useRef } from "react";
import * as THREE from "three";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Html } from "@react-three/drei";
import { Node } from "@xyflow/react";
import { NodeData } from "@/types/nodes";
import { useNodeEditorStore } from "@/components/node-editor/use-node-editor-store";
import { WireTubeMesh } from "./wire-tube-mesh";
import { NodeMesh3D } from "./node-mesh-3d";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  RotateCw,
  Layers,
  Box,
  Compass,
  Copy,
  Plus,
  FileCode2,
  FileText,
  X,
} from "lucide-react";
import { MUTED_COLORS } from "@/lib/node-styles";

const SCALE = 0.007; // canvas px -> world units
const LAYER_Z_GAP = 2.6; // 3D distance between stacked dimension planes

function FlowScene({ viewAllLayers }: { viewAllLayers: boolean }) {
  const layers = useNodeEditorStore((s) => s.layers);
  const activeLayerId = useNodeEditorStore((s) => s.activeLayerId);
  const activeNodes = useNodeEditorStore((s) => s.nodes);
  const activeEdges = useNodeEditorStore((s) => s.edges);
  const selectLayer = useNodeEditorStore((s) => s.selectLayer);

  // Compute bounding center across all relevant nodes
  const displayLayers = useMemo(() => {
    if (!viewAllLayers) {
      const current = layers.find((l) => l.id === activeLayerId);
      return [
        {
          id: activeLayerId,
          name: current?.name || "Active",
          folder: current?.folder,
          nodes: activeNodes,
          edges: activeEdges,
          layerIndex: 0,
        },
      ];
    }
    return layers.map((l, i) => ({
      id: l.id,
      name: l.name,
      folder: l.folder,
      nodes: l.id === activeLayerId ? activeNodes : l.nodes,
      edges: l.id === activeLayerId ? activeEdges : l.edges,
      layerIndex: i,
    }));
  }, [viewAllLayers, layers, activeLayerId, activeNodes, activeEdges]);

  const center = useMemo(() => {
    let allNodes: { position: { x: number; y: number } }[] = [];
    displayLayers.forEach((l) => (allNodes = allNodes.concat(l.nodes)));
    if (allNodes.length === 0) return { x: 0, y: 0 };
    const xs = allNodes.map((n) => n.position.x);
    const ys = allNodes.map((n) => n.position.y);
    return {
      x: (Math.min(...xs) + Math.max(...xs)) / 2,
      y: (Math.min(...ys) + Math.max(...ys)) / 2,
    };
  }, [displayLayers]);

  const pos = (
    nx: number,
    ny: number,
    layerIdx: number
  ): [number, number, number] => [
    (nx - center.x) * SCALE,
    -(ny - center.y) * SCALE,
    viewAllLayers ? (layerIdx - (displayLayers.length - 1) / 2) * LAYER_Z_GAP : 0,
  ];

  // Cross-layer portal beams & shared connections with data payloads
  const bridges = useMemo(() => {
    const portalLinks: {
      a: { li: number; n: Node<NodeData>; layerName: string };
      b: { li: number; n: Node<NodeData>; layerName: string };
      channelName: string;
      payload: any;
    }[] = [];

    displayLayers.forEach((lDest) => {
      for (const nDest of lDest.nodes) {
        if (nDest.type === "layerInputNode" && (nDest.data.config?.sourceNodeId || nDest.data.config?.sourceChannel)) {
          const targetKey = nDest.data.config.sourceChannel;
          displayLayers.forEach((lSrc) => {
            if (lSrc.layerIndex === lDest.layerIndex) return;
            for (const nSrc of lSrc.nodes) {
              if (nSrc.type === "layerOutputNode") {
                const channel = nSrc.data.config?.channelName || "sharedOutput";
                const key = `[${lSrc.name}] ${channel}`;
                if ((!nDest.data.config?.sourceLayerId || nDest.data.config.sourceLayerId === lSrc.id) &&
                  (nDest.data.config?.sourceNodeId ? nSrc.id === nDest.data.config.sourceNodeId : key === targetKey)) {
                  const val =
                    nSrc.data.inputs?.find((i) => i.id === "value")?.value ??
                    nSrc.data.config?.value;
                  portalLinks.push({
                    a: { li: lSrc.layerIndex, n: nSrc, layerName: lSrc.name },
                    b: { li: lDest.layerIndex, n: nDest, layerName: lDest.name },
                    channelName: channel,
                    payload: val,
                  });
                }
              }
            }
          });
        }
      }
    });

    return { portalLinks };
  }, [displayLayers]);

  return (
    <>
      {/* Studio Lighting */}
      <ambientLight intensity={0.9} />
      <directionalLight position={[10, 15, 12]} intensity={1.1} color="#f8fafc" />
      <directionalLight position={[-12, -10, -8]} intensity={0.4} color="#7C93B5" />
      <pointLight position={[0, 0, 10]} intensity={0.5} color="#B99B72" />

      {/* Grid Floor */}
      <gridHelper
        args={[36, 36, "#1e293b", "#0f172a"]}
        position={[0, -4.5, 0]}
        rotation={[0, 0, 0]}
      />

      {/* Render Each Layer as a Translucent Frosted Glass Sheet */}
      {displayLayers.map((layer) => {
        const isCurrent = layer.id === activeLayerId;
        const zOffset = viewAllLayers
          ? (layer.layerIndex - (displayLayers.length - 1) / 2) * LAYER_Z_GAP
          : 0;

        const isPy = layer.name.endsWith(".py");

        return (
          <group
            key={layer.id}
            position={[0, 0, zOffset]}
            scale={isCurrent ? [1.02, 1.02, 1] : [1, 1, 1]}
          >
            {/* Translucent Frosted Glass Paper Sheet */}
            {viewAllLayers && (
              <mesh
                position={[0, 0, 0]}
                onClick={(e) => {
                  e.stopPropagation();
                  selectLayer(layer.id);
                }}
              >
                <planeGeometry args={[16, 10]} />
                <meshStandardMaterial
                  color={isCurrent ? "#1e293b" : "#0f172a"}
                  roughness={0.2}
                  metalness={0.1}
                  transparent
                  opacity={isCurrent ? 0.38 : 0.14}
                  side={2}
                />
              </mesh>
            )}

            {/* Glass Sheet Border Rim */}
            {viewAllLayers && (
              <lineSegments position={[0, 0, 0.01]}>
                <edgesGeometry args={[new (THREE as any).PlaneGeometry(16, 10)]} />
                <lineBasicMaterial
                  color={isCurrent ? MUTED_COLORS.cyan : "#334155"}
                  transparent
                  opacity={isCurrent ? 0.9 : 0.35}
                />
              </lineSegments>
            )}

            {/* Interactive File Header Tab on the Top-Left of the Glass Sheet */}
            {viewAllLayers && (
              <Html
                position={[-7.2, 4.4, 0.05]}
                center={false}
                distanceFactor={14}
                className="select-none pointer-events-auto"
              >
                <div
                  onClick={(e) => {
                    e.stopPropagation();
                    selectLayer(layer.id);
                  }}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-mono cursor-pointer transition-all duration-150 backdrop-blur-md shadow-lg ${
                    isCurrent
                      ? "bg-slate-900/95 border border-cyan-500/80 text-cyan-200 shadow-[0_0_12px_rgba(127,170,176,0.3)] font-bold"
                      : "bg-slate-950/80 border border-slate-800/80 text-zinc-400 hover:text-zinc-200 hover:bg-slate-900/90"
                  }`}
                  title={`Click to select ${layer.name}`}
                >
                  {isPy ? (
                    <FileText className="w-3.5 h-3.5 text-yellow-400 shrink-0" />
                  ) : (
                    <FileCode2 className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                  )}
                  <span>
                    {layer.folder ? `${layer.folder}/` : ""}
                    {layer.name}
                  </span>
                  {isCurrent && (
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse ml-1" />
                  )}
                </div>
              </Html>
            )}

            {/* Nodes on this Layer */}
            {layer.nodes.map((node) => {
              const nodePos: [number, number, number] = [
                (node.position.x - center.x) * SCALE,
                -(node.position.y - center.y) * SCALE,
                0.08,
              ];
              return (
                <NodeMesh3D
                  key={`${layer.id}-${node.id}`}
                  node={node}
                  position={nodePos}
                  layerName={viewAllLayers ? layer.name : undefined}
                  selected={node.selected}
                />
              );
            })}

            {/* Intra-Layer Slim Wires */}
            {layer.edges.map((edge) => {
              const s = layer.nodes.find((n) => n.id === edge.source);
              const t = layer.nodes.find((n) => n.id === edge.target);
              if (!s || !t) return null;

              const isTrigger =
                edge.sourceHandle?.includes("trigger") ||
                edge.targetHandle?.includes("trigger") ||
                edge.animated;

              const val = s.data.outputs?.find((o) => o.id === edge.sourceHandle)?.value;

              return (
                <WireTubeMesh
                  key={`${layer.id}-${edge.id}`}
                  start={[
                    (s.position.x + 85 - center.x) * SCALE,
                    -(s.position.y - center.y) * SCALE,
                    0.08,
                  ]}
                  end={[
                    (t.position.x - 85 - center.x) * SCALE,
                    -(t.position.y - center.y) * SCALE,
                    0.08,
                  ]}
                  isTrigger={isTrigger}
                  animated={edge.animated}
                  dataPayload={val}
                  isCrossLayer={false}
                />
              );
            })}
          </group>
        );
      })}

      {/* Cross-Dimension Slim Portal Beams with Live Data Badges */}
      {viewAllLayers &&
        bridges.portalLinks.map(({ a, b, channelName, payload }, pi) => (
          <WireTubeMesh
            key={`portal-link-${pi}`}
            start={pos(a.n.position.x + 85, a.n.position.y, a.li)}
            end={pos(b.n.position.x - 85, b.n.position.y, b.li)}
            isTrigger={false}
            animated={true}
            color={MUTED_COLORS.cyan}
            channelName={channelName}
            dataPayload={payload}
            isCrossLayer={true}
          />
        ))}
    </>
  );
}

export default function Flow3DView({ onClose }: { onClose: () => void }) {
  const [viewAllLayers, setViewAllLayers] = useState(true);
  const [autoRotate, setAutoRotate] = useState(false);
  const controlsRef = useRef<any>(null);

  const nodes = useNodeEditorStore((s) => s.nodes);
  const edges = useNodeEditorStore((s) => s.edges);
  const layers = useNodeEditorStore((s) => s.layers);
  const activeLayerId = useNodeEditorStore((s) => s.activeLayerId);
  const duplicateLayer = useNodeEditorStore((s) => s.duplicateLayer);
  const addLayer = useNodeEditorStore((s) => s.addLayer);
  const setIsLayersViewOpen = useNodeEditorStore((s) => s.setIsLayersViewOpen);

  const activeLayer = layers.find((l) => l.id === activeLayerId);

  const handleDuplicateDimension = () => {
    if (activeLayer) {
      duplicateLayer(activeLayer.id);
      toast.success(`Duplicated dimension: ${activeLayer.name}`);
    }
  };

  const handleAddDimension = () => {
    addLayer();
    toast.success("Created new dimension workspace plane");
  };

  const handleOpenDeck = () => {
    onClose();
    setIsLayersViewOpen(true);
  };

  const resetCamera = () => {
    if (controlsRef.current) {
      controlsRef.current.reset();
    }
  };

  return (
    <div className="absolute inset-0 bg-slate-950/95 backdrop-blur-2xl z-50 flex flex-col select-none animate-in fade-in duration-200">
      {/* Top HUD Toolbar */}
      <div className="flex items-center justify-between px-6 py-3.5 border-b border-slate-800/80 bg-slate-950/80">
        <div className="flex items-center gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Box className="w-4 h-4 text-cyan-400" />
              <h2 className="text-sm font-bold text-zinc-100 uppercase tracking-wider">
                Flow 3D Spatial Architecture
              </h2>
            </div>
            <p className="text-[11px] text-zinc-400 mt-0.5">
              Live multi-file component hierarchy in translucent glass 3D space
            </p>
          </div>

          <div className="h-6 w-px bg-slate-800 hidden md:block" />

          {/* Telemetry Chips */}
          <div className="hidden md:flex items-center gap-2 font-mono text-[10px]">
            <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-zinc-300">
              {nodes.length} Nodes
            </span>
            <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-zinc-300">
              {edges.length} Wires
            </span>
            <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-cyan-400">
              {layers.length} Component Files
            </span>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setViewAllLayers(!viewAllLayers)}
            className={`h-8 text-xs border-slate-800 bg-slate-900/90 text-zinc-200 hover:bg-slate-800 ${
              viewAllLayers ? "border-cyan-500/50 text-cyan-300" : ""
            }`}
          >
            <Layers className="w-3.5 h-3.5 mr-1.5" />
            {viewAllLayers ? "All Files (3D Stack)" : "Single File"}
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleAddDimension}
            className="h-8 text-xs border-slate-800 bg-slate-900/90 text-zinc-200 hover:bg-slate-800"
            title="Create new component file"
          >
            <Plus className="w-3.5 h-3.5 mr-1" />
            New File
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleDuplicateDimension}
            className="h-8 text-xs border-slate-800 bg-slate-900/90 text-zinc-200 hover:bg-slate-800"
            title="Clone active component file"
          >
            <Copy className="w-3.5 h-3.5 mr-1" />
            Duplicate
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleOpenDeck}
            className="h-8 text-xs border-slate-800 bg-slate-900/90 text-purple-300 hover:bg-purple-950/40"
            title="Switch to 2D Layer Deck"
          >
            <Layers className="w-3.5 h-3.5 mr-1.5 text-purple-400" />
            2D Deck
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setAutoRotate(!autoRotate)}
            className={`h-8 text-xs border-slate-800 bg-slate-900/90 text-zinc-200 hover:bg-slate-800 ${
              autoRotate ? "border-amber-500/50 text-amber-300" : ""
            }`}
          >
            <RotateCw className="w-3.5 h-3.5 mr-1.5" />
            Orbit
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={resetCamera}
            className="h-8 text-xs border-slate-800 bg-slate-900/90 text-zinc-200 hover:bg-slate-800"
          >
            <Compass className="w-3.5 h-3.5 mr-1.5" />
            Center
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="h-8 w-8 p-0 text-zinc-400 hover:text-zinc-100 hover:bg-slate-800 rounded-full ml-2"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* 3D Canvas Viewport */}
      <div className="flex-1 relative w-full h-full cursor-grab active:cursor-grabbing">
        <Canvas
          camera={{ position: [0, 4, 18], fov: 45 }}
          className="w-full h-full"
        >
          <OrbitControls
            ref={controlsRef}
            enableDamping
            dampingFactor={0.08}
            autoRotate={autoRotate}
            autoRotateSpeed={0.8}
            maxDistance={35}
            minDistance={3}
          />
          <FlowScene viewAllLayers={viewAllLayers} />
        </Canvas>

        {/* Bottom Floating Hint */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full bg-slate-900/80 border border-slate-800/80 backdrop-blur-md text-[11px] text-zinc-400 flex items-center gap-2 shadow-xl pointer-events-none">
          <span>Click any file tab or glass sheet to select & focus</span>
          <span className="text-zinc-600">•</span>
          <span>Left-Drag to rotate</span>
          <span className="text-zinc-600">•</span>
          <span>Right-Drag to pan</span>
          <span className="text-zinc-600">•</span>
          <span>Scroll to zoom</span>
        </div>
      </div>
    </div>
  );
}
