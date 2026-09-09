"use client";

import React from "react";
import {
  Terminal,
  Search,
  Box,
  Layers,
  Check,
  Compass,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
} from "@/components/ui/dropdown-menu";
import { useNodeEditorStore } from "../use-node-editor-store";

export function ViewMenu({
  onToggleTerminal,
  onOpenFinder,
  onToggle3D,
  onOpenCommandPalette,
}: {
  onToggleTerminal: () => void;
  onOpenFinder: () => void;
  onToggle3D: () => void;
  onOpenCommandPalette: () => void;
}) {
  const layers = useNodeEditorStore((s) => s.layers);
  const activeLayerId = useNodeEditorStore((s) => s.activeLayerId);
  const selectLayer = useNodeEditorStore((s) => s.selectLayer);
  const setIsLayersViewOpen = useNodeEditorStore((s) => s.setIsLayersViewOpen);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="px-2 py-1 text-xs font-medium text-zinc-300 hover:text-zinc-100 hover:bg-zinc-800/80 rounded transition-colors cursor-pointer outline-none select-none">
        View
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-[260px] bg-zinc-950/95 border-zinc-800 text-zinc-200">
        <DropdownMenuItem onClick={onOpenCommandPalette} className="cursor-pointer">
          <Compass className="w-3.5 h-3.5 mr-2 text-amber-400" />
          <span>Command Palette...</span>
          <DropdownMenuShortcut>Ctrl+Shift+P</DropdownMenuShortcut>
        </DropdownMenuItem>

        <DropdownMenuItem onClick={onOpenFinder} className="cursor-pointer">
          <Search className="w-3.5 h-3.5 mr-2 text-cyan-400" />
          <span>Find Nodes on Canvas...</span>
          <DropdownMenuShortcut>Ctrl+F</DropdownMenuShortcut>
        </DropdownMenuItem>

        <DropdownMenuItem onClick={onToggleTerminal} className="cursor-pointer">
          <Terminal className="w-3.5 h-3.5 mr-2 text-sky-400" />
          <span>Toggle Output Terminal</span>
          <DropdownMenuShortcut>Ctrl+`</DropdownMenuShortcut>
        </DropdownMenuItem>

        <DropdownMenuSeparator className="bg-zinc-800/80" />

        <DropdownMenuItem onClick={() => setIsLayersViewOpen(true)} className="cursor-pointer">
          <Layers className="w-3.5 h-3.5 mr-2 text-purple-400" />
          <span>Dimension Stack Overlay</span>
        </DropdownMenuItem>

        <DropdownMenuItem onClick={onToggle3D} className="cursor-pointer">
          <Box className="w-3.5 h-3.5 mr-2 text-cyan-400" />
          <span>Flow 3D Spatial Visualizer</span>
        </DropdownMenuItem>

        {/* Switch Active Dimension Submenu */}
        <DropdownMenuSub>
          <DropdownMenuSubTrigger className="cursor-pointer">
            <Layers className="w-3.5 h-3.5 mr-2 text-zinc-400" />
            <span>Switch Dimension Layer</span>
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent className="min-w-[240px] bg-zinc-950/95 border-zinc-800 text-zinc-200">
            {layers.map((l, index) => {
              const isActive = l.id === activeLayerId;
              return (
                <DropdownMenuItem
                  key={l.id}
                  onClick={() => selectLayer(l.id)}
                  className="cursor-pointer flex items-center justify-between"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono text-zinc-500">{index + 1}.</span>
                    <span className={`text-xs ${isActive ? "text-cyan-300 font-bold" : "text-zinc-300"}`}>
                      {l.name}
                    </span>
                  </div>
                  {isActive && <Check className="w-3.5 h-3.5 text-cyan-400" />}
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuSubContent>
        </DropdownMenuSub>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
