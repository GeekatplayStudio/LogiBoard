"use client";

import React, { useMemo } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useNodeEditorStore } from "./use-node-editor-store";
import {
  Network,
  ArrowUpRight,
  ArrowDownLeft,
  CheckCircle2,
  AlertCircle,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface LayerPortalConfigProps {
  type: string | undefined;
  data: any;
  onConfigChange: (key: string, val: any) => void;
}

export default function LayerPortalConfig({
  type,
  data,
  onConfigChange,
}: LayerPortalConfigProps) {
  const layers = useNodeEditorStore((s) => s.layers);
  const activeLayerId = useNodeEditorStore((s) => s.activeLayerId);
  const activeNodes = useNodeEditorStore((s) => s.nodes);
  const addNode = useNodeEditorStore((s) => s.addNode);
  const activeLayer = layers.find((l) => l.id === activeLayerId);

  // Discover all exported channels across all layers in the project
  // Correctly merges live canvas nodes from active layer and background layers
  const availableExports = useMemo(() => {
    const list: {
      layerId: string;
      layerName: string;
      nodeId: string;
      nodeLabel: string;
      channelName: string;
      value: any;
    }[] = [];

    layers.forEach((l) => {
      const layerNodes = l.id === activeLayerId ? activeNodes : l.nodes;
      layerNodes.forEach((n) => {
        if (n.type === "layerOutputNode") {
          const channelName = n.data.config?.channelName || "sharedOutput";
          const val = n.data.outputs?.find((i) => i.id === "value")?.value;
          list.push({
            layerId: l.id,
            layerName: l.name,
            nodeId: n.id,
            nodeLabel: n.data.label || "Layer Export Portal",
            channelName,
            value: val,
          });
        }
      });
    });

    return list;
  }, [layers, activeLayerId, activeNodes]);

  // 1. Layer Output (Export Portal)
  if (type === "layerOutputNode") {
    const channel = data.config?.channelName ?? "sharedOutput";
    const inputValue = data.outputs?.find((i: any) => i.id === "value")?.value;

    return (
      <div className="space-y-2 p-1">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-cyan-400">
            <ArrowUpRight className="w-3.5 h-3.5" />
            <Label className="text-[10px] font-bold uppercase tracking-wide">
              Export Channel Name
            </Label>
          </div>
          <span className="text-[9px] font-mono text-zinc-400 bg-zinc-900/90 px-1.5 py-0.5 rounded border border-zinc-800">
            [{activeLayer?.name || "Layer"}]
          </span>
        </div>

        <Input
          type="text"
          value={channel}
          onChange={(e) => {
            const val = e.target.value;
            onConfigChange("channelName", val);
          }}
          className="h-7 text-xs bg-zinc-950 border-zinc-800 text-cyan-200 font-mono focus:border-cyan-500/50"
          placeholder="e.g. userToken, sensorData"
        />

        <div className="p-2 rounded bg-zinc-950/70 border border-zinc-900 flex items-center justify-between text-[9px] font-mono">
          <span className="text-zinc-500">Broadcasting:</span>
          <span className="text-cyan-300 font-semibold truncate max-w-[140px]">
            [{activeLayer?.name || "Layer"}] {channel}
          </span>
        </div>

        {inputValue !== undefined && (
          <div className="flex items-center justify-between text-[9px] text-zinc-500 px-1">
            <span>Payload Value:</span>
            <span className="text-zinc-300 font-mono font-medium truncate max-w-[120px]">
              {typeof inputValue === "object" ? JSON.stringify(inputValue) : String(inputValue)}
            </span>
          </div>
        )}
      </div>
    );
  }

  // 2. Layer Input (Import Portal)
  if (type === "layerInputNode") {
    const selectedSource = data.config?.sourceChannel ?? "";
    const matchedExport = availableExports.find(
      (e) => (!data.config?.sourceLayerId || data.config.sourceLayerId === e.layerId) &&
        (data.config?.sourceNodeId ? e.nodeId === data.config.sourceNodeId : `[${e.layerName}] ${e.channelName}` === selectedSource)
    );
    const isConnected = !!matchedExport;

    return (
      <div className="space-y-2 p-1">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-purple-400">
            <ArrowDownLeft className="w-3.5 h-3.5" />
            <Label className="text-[10px] font-bold uppercase tracking-wide">
              Import Source Channel
            </Label>
          </div>
          {isConnected ? (
            <span className="flex items-center gap-1 text-[8px] text-emerald-400 font-mono bg-emerald-950/40 border border-emerald-800/40 px-1 py-0.5 rounded">
              <CheckCircle2 className="w-2.5 h-2.5" /> Connected
            </span>
          ) : (
            <span className="flex items-center gap-1 text-[8px] text-amber-400 font-mono bg-amber-950/40 border border-amber-800/40 px-1 py-0.5 rounded">
              <AlertCircle className="w-2.5 h-2.5" /> Unlinked
            </span>
          )}
        </div>

        {/* Dynamic Selector Dropdown */}
        {availableExports.length > 0 ? (
          <Select
            value={matchedExport?.nodeId ?? ""}
            onValueChange={(val) => {
              const match = availableExports.find(
                (e) => e.nodeId === val
              );

              if (match) {
                onConfigChange("sourceChannel", `[${match.layerName}] ${match.channelName}`);
                onConfigChange("sourceLayerId", match.layerId);
                onConfigChange("sourceNodeId", match.nodeId);
              }
            }}
          >
            <SelectTrigger className="h-7 text-xs bg-zinc-950 border-zinc-800 text-purple-200 font-mono focus:border-purple-500/50">
              <SelectValue placeholder="Select layer export..." />
            </SelectTrigger>
            <SelectContent className="bg-zinc-900 border-zinc-800 text-zinc-200">
              {availableExports.map((e) => {
                const key = e.nodeId;
                return (
                  <SelectItem key={`${e.layerId}-${e.nodeId}`} value={key}>
                    <div className="flex items-center gap-1.5 text-xs font-mono">
                      <span className="text-zinc-400">[{e.layerName}]</span>
                      <span className="text-purple-300 font-semibold">
                        {e.channelName}
                      </span>
                    </div>
                  </SelectItem>
                );
              })}
            </SelectContent>
          </Select>
        ) : (
          <div className="p-2.5 rounded bg-zinc-950/60 border border-zinc-800/80 text-[10px] text-zinc-400 space-y-2">
            <div className="flex items-center gap-1 text-amber-400 font-medium">
              <Network className="w-3 h-3" /> No Layer Exports Found
            </div>
            <p className="text-[9px] text-zinc-400 leading-tight">
              Add a <span className="text-cyan-300 font-mono">Layer Export Portal</span> in any dimension to share its outputs.
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => addNode("layerOutputNode", 250, 150)}
              className="h-6 text-[10px] w-full gap-1 border-zinc-800 bg-zinc-900 hover:bg-zinc-800 text-cyan-300"
            >
              <Plus className="w-3 h-3" /> Add Export Portal Here
            </Button>
          </div>
        )}

        {/* Live Received Value Preview */}
        {matchedExport && matchedExport.value !== undefined && (
          <div className="p-2 rounded bg-zinc-950/70 border border-zinc-900 flex items-center justify-between text-[9px] font-mono">
            <span className="text-zinc-500">Live Value:</span>
            <span className="text-purple-300 font-semibold truncate max-w-[140px]">
              {typeof matchedExport.value === "object"
                ? JSON.stringify(matchedExport.value)
                : String(matchedExport.value)}
            </span>
          </div>
        )}
      </div>
    );
  }

  return null;
}
