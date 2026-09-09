"use client";

import React from "react";
import {
  Layers,
  Cpu,
  Sparkles,
  Globe,
  Key,
  CheckCircle2,
  Compass,
} from "lucide-react";
import { useNodeEditorStore } from "./use-node-editor-store";
import { useSettingsStore, type LlmProviderId } from "./store/settings-store";
import { useVsSync } from "./use-vs-sync";

export default function StatusBar({
  onOpenCommandPalette,
  onToggleTerminal,
}: {
  onOpenCommandPalette: () => void;
  onToggleTerminal: () => void;
}) {
  const vsSync = useVsSync();
  const nodes = useNodeEditorStore((s) => s.nodes);
  const edges = useNodeEditorStore((s) => s.edges);
  const isRunning = useNodeEditorStore((s) => s.isRunning);
  const isPaused = useNodeEditorStore((s) => s.isPaused);
  const layers = useNodeEditorStore((s) => s.layers);
  const activeLayerId = useNodeEditorStore((s) => s.activeLayerId);
  const setIsLayersViewOpen = useNodeEditorStore((s) => s.setIsLayersViewOpen);

  const activeProvider = useSettingsStore((s) => s.activeProvider);
  const providerModel = useSettingsStore((s) => s[s.activeProvider].model);
  const setIsSettingsOpen = useSettingsStore((s) => s.setIsSettingsOpen);

  const activeLayer = layers.find((l) => l.id === activeLayerId) ?? layers[0];

  const getProviderIcon = (p: LlmProviderId) => {
    if (p === "gemini") return <Sparkles className="w-3 h-3 text-amber-400" />;
    if (p === "openai") return <Globe className="w-3 h-3 text-cyan-400" />;
    if (p === "anthropic") return <Key className="w-3 h-3 text-purple-400" />;
    if (p === "custom") return <Globe className="w-3 h-3 text-blue-400" />;
    return <Cpu className="w-3 h-3 text-emerald-400" />;
  };

  const getProviderLabel = (p: LlmProviderId) => {
    if (p === "gemini") return "Gemini";
    if (p === "openai") return "OpenAI";
    if (p === "anthropic") return "Claude";
    if (p === "custom") return "Custom";
    return "Ollama";
  };

  return (
    <footer className="h-6 border-t border-zinc-900 bg-zinc-950 px-3 flex items-center justify-between text-[11px] text-zinc-400 select-none shrink-0 z-20">
      {/* Left Section */}
      <div className="flex items-center gap-3">
        {/* Command Palette Trigger */}
        <button
          onClick={onOpenCommandPalette}
          className="flex items-center gap-1 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900 px-1.5 py-0.5 rounded transition-colors cursor-pointer"
          title="Open Command Palette (Ctrl+Shift+P)"
        >
          <Compass className="w-3 h-3 text-amber-500" />
          <span>Commands</span>
        </button>

        <span className="text-zinc-800">|</span>

        {/* Engine Status */}
        <div className="flex items-center gap-1.5">
          <span
            className={`w-2 h-2 rounded-full ${
              isRunning
                ? "bg-amber-400 animate-pulse shadow-[0_0_6px_rgba(251,191,36,0.8)]"
                : isPaused
                ? "bg-blue-400 shadow-[0_0_6px_rgba(96,165,250,0.8)]"
                : "bg-emerald-500/70"
            }`}
          />
          <span className="text-zinc-300 font-medium">
            {isRunning ? "Running" : isPaused ? "Paused" : "Idle"}
          </span>
        </div>

        <span className="text-zinc-800">|</span>

        {/* Node & Wire Count */}
        <span className="text-zinc-400">
          <strong className="text-zinc-300 font-semibold">{nodes.length}</strong> nodes,{" "}
          <strong className="text-zinc-300 font-semibold">{edges.length}</strong> wires
        </span>

        <span className="text-zinc-800">|</span>

        {/* Active Layer Dimension */}
        <button
          onClick={() => setIsLayersViewOpen(true)}
          className="flex items-center gap-1 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900 px-1.5 py-0.5 rounded transition-colors cursor-pointer"
          title="Click to open 3D Layer Stack View"
        >
          <Layers className="w-3 h-3 text-indigo-400" />
          <span>{activeLayer?.name ?? "Alpha Dimension"}</span>
        </button>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-3">
        {/* IDE Bridge Status */}
        <div
          className="flex items-center gap-1 text-[10px] font-mono"
          title={
            vsSync.isConnected
              ? `Visual Studio Bridge Active${vsSync.lastFile ? ` · Last: ${vsSync.lastFile}` : ""}`
              : "Visual Studio Bridge Offline (Start backend on :8000)"
          }
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              vsSync.isConnected ? "bg-emerald-400 shadow-[0_0_5px_rgba(52,211,153,0.8)]" : "bg-zinc-600"
            }`}
          />
          <span className={vsSync.isConnected ? "text-zinc-300" : "text-zinc-500"}>
            {vsSync.isConnected ? (vsSync.lastFile ? `VS: ${vsSync.lastFile}` : "IDE: Connected") : "IDE: Offline"}
          </span>
        </div>

        <span className="text-zinc-800">|</span>

        {/* Terminal / Event Log Toggle */}
        <button
          onClick={onToggleTerminal}
          className="flex items-center gap-1 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900 px-1.5 py-0.5 rounded transition-colors cursor-pointer"
          title="Toggle Terminal Panel (Ctrl+`)"
        >
          <CheckCircle2 className="w-3 h-3 text-emerald-400" />
          <span>Ready</span>
        </button>

        <span className="text-zinc-800">|</span>

        {/* Active LLM Provider / Model Selector */}
        <button
          onClick={() => setIsSettingsOpen(true)}
          className="flex items-center gap-1 text-zinc-300 hover:text-zinc-100 hover:bg-zinc-900 px-1.5 py-0.5 rounded transition-colors font-mono text-[10px] cursor-pointer"
          title="Click to configure Cloud LLMs (Gemini, OpenAI, Claude, Ollama)"
        >
          {getProviderIcon(activeProvider)}
          <span>
            {getProviderLabel(activeProvider)}: {providerModel || "auto"}
          </span>
        </button>
      </div>
    </footer>
  );
}
