"use client";

import React, { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { Group, Panel, Separator, usePanelRef } from "react-resizable-panels";
import Sidebar from "@/components/node-editor/sidebar";
import Canvas from "@/components/node-editor/canvas";
import Toolbar from "@/components/node-editor/toolbar";
import NlInputBar from "@/components/node-editor/nl-input-bar";
import CodePanel from "@/components/node-editor/code-panel";
import TestPanel from "@/components/node-editor/test-panel";
import TerminalPanel from "@/components/node-editor/terminal-panel";
import LayersStackView from "@/components/node-editor/layers-stack-view";
import HelpAboutModal from "@/components/node-editor/help-about-modal";
import CommandPalette from "@/components/node-editor/command-palette";
import StatusBar from "@/components/node-editor/status-bar";
import SettingsModal from "@/components/node-editor/settings-modal";
import AppMenuBar from "@/components/node-editor/menu-bar";
import { useNodeEditorStore } from "@/components/node-editor/use-node-editor-store";
import { useSettingsStore } from "@/components/node-editor/store/settings-store";
import { useBlockStrayFileDrops } from "@/components/node-editor/use-file-drop";
import { Layers, Plus, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

// three.js scene is client-only and heavy — load it on demand, never in SSR.
const Flow3DView = dynamic(() => import("@/components/three/flow-3d-view"), { ssr: false });

export default function Home() {
  useBlockStrayFileDrops();

  // Layer controls
  const layers = useNodeEditorStore((state) => state.layers);
  const activeLayerId = useNodeEditorStore((state) => state.activeLayerId);
  const isLayersViewOpen = useNodeEditorStore((state) => state.isLayersViewOpen);
  const addLayer = useNodeEditorStore((state) => state.addLayer);
  const selectLayer = useNodeEditorStore((state) => state.selectLayer);
  const setIsLayersViewOpen = useNodeEditorStore((state) => state.setIsLayersViewOpen);
  const runAll = useNodeEditorStore((state) => state.runAll);
  const stepOnce = useNodeEditorStore((state) => state.stepOnce);
  const saveToFile = useNodeEditorStore((state) => state.saveToFile);
  const saveAsToFile = useNodeEditorStore((state) => state.saveAsToFile);
  const selectAllNodes = useNodeEditorStore((state) => state.selectAllNodes);

  const hasTestPanel = useNodeEditorStore((state) => state.testPanel !== null);
  const [helpTab, setHelpTab] = useState<"help" | "about" | null>(null);
  const [is3DOpen, setIs3DOpen] = useState(false);
  const [isCmdPaletteOpen, setIsCmdPaletteOpen] = useState(false);
  const [isFinderOpen, setIsFinderOpen] = useState(false);

  const setIsSettingsOpen = useSettingsStore((state) => state.setIsSettingsOpen);

  const terminalRef = usePanelRef();
  const toggleTerminal = React.useCallback(() => {
    const panel = terminalRef.current;
    if (!panel) return;
    if (panel.isCollapsed()) panel.expand();
    else panel.collapse();
  }, [terminalRef]);

  // Global hotkeys: Ctrl+Shift+P, F1, Ctrl+F, F5, F10, Ctrl+,, Ctrl+S, Ctrl+A
  useEffect(() => {
    const handleGlobalKeys = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);

      const mod = e.ctrlKey || e.metaKey;

      // Ctrl+Shift+P or F1 for Command Palette
      if (mod && e.shiftKey && e.key.toLowerCase() === "p") {
        e.preventDefault();
        setIsCmdPaletteOpen((prev) => !prev);
        return;
      }
      if (e.key === "F1") {
        e.preventDefault();
        setIsCmdPaletteOpen((prev) => !prev);
        return;
      }

      // Ctrl+F for Canvas Finder (when not typing in form field)
      if (mod && e.key.toLowerCase() === "f" && !isInput) {
        e.preventDefault();
        setIsFinderOpen((prev) => !prev);
        return;
      }

      // Ctrl+S / Ctrl+Shift+S for Save / Save As
      if (mod && e.key.toLowerCase() === "s" && !isInput) {
        e.preventDefault();
        if (e.shiftKey) {
          const customName = window.prompt("Save algorithm as:", `flow_${Date.now()}`);
          if (customName) saveAsToFile(customName);
        } else {
          saveToFile();
        }
        return;
      }

      // Ctrl+A for Select All Nodes (when not in text input)
      if (mod && e.key.toLowerCase() === "a" && !isInput) {
        e.preventDefault();
        selectAllNodes();
        return;
      }

      // Ctrl+, for Settings
      if (mod && e.key === ",") {
        e.preventDefault();
        setIsSettingsOpen(true);
        return;
      }

      // F5 Run / F10 Step
      if (e.key === "F5" && !isInput) {
        e.preventDefault();
        runAll();
        return;
      }
      if (e.key === "F10" && !isInput) {
        e.preventDefault();
        stepOnce();
        return;
      }

      // Ctrl+` for Terminal
      if (mod && e.key === "`") {
        e.preventDefault();
        toggleTerminal();
        return;
      }
    };

    window.addEventListener("keydown", handleGlobalKeys);
    return () => window.removeEventListener("keydown", handleGlobalKeys);
  }, [runAll, stepOnce, setIsSettingsOpen, toggleTerminal, saveToFile, saveAsToFile, selectAllNodes]);

  // Keyboard controls for the 3D deck carousel + closing the 3D preview
  useEffect(() => {
    if (!isLayersViewOpen && !is3DOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (is3DOpen) {
        if (e.key === "Escape") setIs3DOpen(false);
        return;
      }
      const activeIdx = layers.findIndex((l) => l.id === activeLayerId);
      if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        e.preventDefault();
        selectLayer(layers[(activeIdx + 1) % layers.length].id);
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        e.preventDefault();
        selectLayer(layers[(activeIdx - 1 + layers.length) % layers.length].id);
      } else if (e.key === "Enter" || e.key === "Escape") {
        e.preventDefault();
        setIsLayersViewOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isLayersViewOpen, is3DOpen, layers, activeLayerId, selectLayer, setIsLayersViewOpen]);

  return (
    <div className="relative flex flex-col h-dvh w-full overflow-hidden bg-zinc-950 text-zinc-100 select-none">
      {/* Top Header with App Logo, Traditional Menu Bar, and Toolbar Controls */}
      <header className="h-10 border-b border-zinc-900 bg-zinc-950 flex items-center justify-between px-3 z-20 shrink-0 gap-3">
        <div className="flex items-center gap-3 shrink-0">
          <div className="flex items-center gap-2" title="LogiTensor Visual Algorithm Studio">
            <div className="flex items-center justify-center w-6 h-6 rounded-md bg-gradient-to-br from-amber-500 to-orange-600 shadow-[0_0_10px_rgba(245,158,11,0.35)]">
              <Layers className="w-3.5 h-3.5 text-zinc-950" />
            </div>
            <span className="font-black text-[11px] uppercase tracking-wider bg-gradient-to-r from-amber-400 to-orange-500 bg-clip-text text-transparent">
              LogiTensor
            </span>
          </div>

          <div className="w-px h-4 bg-zinc-800/80" />

          {/* Traditional Desktop Dropdown Menu Bar */}
          <AppMenuBar
            onHelp={() => setHelpTab("help")}
            onAbout={() => setHelpTab("about")}
            onToggle3D={() => setIs3DOpen(true)}
            onToggleTerminal={toggleTerminal}
            onOpenFinder={() => setIsFinderOpen(true)}
            onOpenCommandPalette={() => setIsCmdPaletteOpen(true)}
          />
        </div>

        <Toolbar
          onHelp={() => setHelpTab("help")}
          onAbout={() => setHelpTab("about")}
          onToggle3D={() => setIs3DOpen(true)}
          onToggleTerminal={toggleTerminal}
        />
      </header>

      {/* Natural-Language Flow Builder */}
      <NlInputBar />

      {/* Workspace Over Terminal */}
      <Group orientation="vertical" className="flex-1 min-h-0">
        <Panel id="workspace" minSize="30%" className="min-h-0">
          <Group orientation="horizontal" className="h-full min-h-0">
            <Panel id="palette" defaultSize="16%" minSize="170px" collapsible collapsedSize={0} className="h-full min-w-0">
              <Sidebar />
            </Panel>
            <Separator className="w-1 bg-zinc-900 hover:bg-amber-700/50 transition-colors" title="Drag to resize palette" />
            <Panel id="canvas" defaultSize="58%" minSize="30%" className="h-full">
              <div className="relative h-full">
                <Canvas isFinderOpen={isFinderOpen} onCloseFinder={() => setIsFinderOpen(false)} />
                {/* Floating Multilayer Controls */}
                <div className="absolute top-4 right-4 z-30 flex items-center gap-1.5 bg-zinc-950/85 backdrop-blur-md border border-zinc-800/80 p-1.5 rounded-lg shadow-lg">
                  <button
                    onClick={() => {
                      const idx = layers.findIndex((l) => l.id === activeLayerId);
                      selectLayer(layers[(idx - 1 + layers.length) % layers.length].id);
                    }}
                    disabled={layers.length <= 1}
                    className="p-1 rounded text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 disabled:opacity-30 transition cursor-pointer"
                    title="Previous dimension"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setIsLayersViewOpen(!isLayersViewOpen)}
                    className="flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-bold text-zinc-300 hover:text-zinc-100 bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 hover:border-zinc-700 rounded transition cursor-pointer"
                    title="Show workspaces as layers"
                  >
                    <Layers className="w-3.5 h-3.5 text-cyan-400" />
                    <span>{layers.findIndex((l) => l.id === activeLayerId) + 1} / {layers.length}</span>
                  </button>
                  <button
                    onClick={() => {
                      const idx = layers.findIndex((l) => l.id === activeLayerId);
                      selectLayer(layers[(idx + 1) % layers.length].id);
                    }}
                    disabled={layers.length <= 1}
                    className="p-1 rounded text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 disabled:opacity-30 transition cursor-pointer"
                    title="Next dimension"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => addLayer()}
                    className="p-1 rounded bg-cyan-600 hover:bg-cyan-500 text-zinc-950 transition active:scale-95 shadow-[0_0_8px_rgba(8,145,178,0.3)] cursor-pointer"
                    title="Create new dimension layer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </Panel>
            <Separator className="w-1 bg-zinc-900 hover:bg-emerald-700/50 transition-colors" title="Drag to resize code panel" />
            <Panel id="code" defaultSize="26%" minSize="200px" collapsible collapsedSize={0} className="h-full min-w-0">
              <Group orientation="vertical" className="h-full min-h-0">
                <Panel id="code-editor" minSize="20%" className="min-h-0">
                  <CodePanel />
                </Panel>
                {hasTestPanel && (
                  <>
                    <Separator className="h-1 bg-zinc-900 hover:bg-violet-700/50 transition-colors" title="Drag to resize generated-test pane" />
                    <Panel id="test-code" defaultSize="40%" minSize="72px" className="min-h-0">
                      <TestPanel />
                    </Panel>
                  </>
                )}
              </Group>
            </Panel>
          </Group>
        </Panel>

        <Separator className="h-1 bg-zinc-900 hover:bg-sky-700/50 transition-colors" title="Drag to resize terminal" />
        <Panel id="terminal" panelRef={terminalRef} defaultSize="24%" minSize="72px" collapsible collapsedSize={0} className="min-h-0">
          <TerminalPanel />
        </Panel>
      </Group>

      {/* VS Code-Style Bottom Status Bar */}
      <StatusBar
        onOpenCommandPalette={() => setIsCmdPaletteOpen(true)}
        onToggleTerminal={toggleTerminal}
      />

      {/* Command Palette Modal */}
      <CommandPalette
        isOpen={isCmdPaletteOpen}
        onClose={() => setIsCmdPaletteOpen(false)}
        onToggle3D={() => setIs3DOpen(true)}
        onToggleTerminal={toggleTerminal}
        onOpenFinder={() => setIsFinderOpen(true)}
      />

      {/* Settings Modal */}
      <SettingsModal />

      {/* 3D Stack Deck Overlay */}
      {isLayersViewOpen && (
        <div className="absolute inset-0 bg-zinc-950/90 backdrop-blur-xl z-50 flex flex-col px-6 pt-5 select-none">
          <div className="w-full flex items-center justify-between">
            <div className="flex flex-col gap-0.5">
              <h2 className="text-lg font-semibold text-zinc-100">Dimension Stack</h2>
              <p className="text-xs text-zinc-500">
                X-ray view of every dimension&apos;s logic flow, with live bridge wiring between layers
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsLayersViewOpen(false)}
              className="h-8 border-zinc-800 hover:bg-zinc-900 text-zinc-400 hover:text-zinc-200"
            >
              Close (ESC)
            </Button>
          </div>
          <LayersStackView />
        </div>
      )}

      {/* Three.js Flow Preview Overlay */}
      {is3DOpen && <Flow3DView onClose={() => setIs3DOpen(false)} />}

      <HelpAboutModal tab={helpTab} onTabChange={setHelpTab} onClose={() => setHelpTab(null)} />
    </div>
  );
}
