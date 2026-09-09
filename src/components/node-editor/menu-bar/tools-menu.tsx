"use client";

import React from "react";
import {
  Cpu,
  Compass,
  Search,
  Box,
  Layers,
  ClipboardList,
} from "lucide-react";
import { useRouter } from "next/navigation";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
} from "@/components/ui/dropdown-menu";
import { useNodeEditorStore } from "../use-node-editor-store";
import { getLogEntries } from "@/lib/debug-log";
import { buildRunReport, downloadRunReport } from "@/lib/run-report";
import { toast } from "sonner";

export function ToolsMenu({
  onOpenCommandPalette,
  onOpenFinder,
  onToggle3D,
}: {
  onOpenCommandPalette: () => void;
  onOpenFinder: () => void;
  onToggle3D: () => void;
}) {
  const router = useRouter();
  const nodes = useNodeEditorStore((s) => s.nodes);
  const edges = useNodeEditorStore((s) => s.edges);
  const lastRun = useNodeEditorStore((s) => s.lastRun);
  const setIsLayersViewOpen = useNodeEditorStore((s) => s.setIsLayersViewOpen);

  const handleRunReport = async () => {
    const report = buildRunReport({ nodes, edges, lastRun, debugLog: getLogEntries() });
    const markdown = downloadRunReport(report);
    try {
      await navigator.clipboard.writeText(markdown);
      toast.success(lastRun ? "Diagnostic report downloaded & copied to clipboard" : "Diagnostic report downloaded");
    } catch {
      toast.info("Diagnostic report downloaded");
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="px-2 py-1 text-xs font-medium text-zinc-300 hover:text-zinc-100 hover:bg-zinc-800/80 rounded transition-colors cursor-pointer outline-none select-none">
        Tools
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-[260px] bg-zinc-950/95 border-zinc-800 text-zinc-200">
        <DropdownMenuItem onClick={() => router.push("/device-lab")} className="cursor-pointer">
          <Cpu className="w-3.5 h-3.5 mr-2 text-emerald-400" />
          <span>Device Lab (Hardware Companion)</span>
        </DropdownMenuItem>

        <DropdownMenuSeparator className="bg-zinc-800/80" />

        <DropdownMenuItem onClick={onOpenCommandPalette} className="cursor-pointer">
          <Compass className="w-3.5 h-3.5 mr-2 text-amber-400" />
          <span>Command Palette...</span>
          <DropdownMenuShortcut>Ctrl+Shift+P</DropdownMenuShortcut>
        </DropdownMenuItem>

        <DropdownMenuItem onClick={onOpenFinder} className="cursor-pointer">
          <Search className="w-3.5 h-3.5 mr-2 text-cyan-400" />
          <span>Canvas Node Finder...</span>
          <DropdownMenuShortcut>Ctrl+F</DropdownMenuShortcut>
        </DropdownMenuItem>

        <DropdownMenuSeparator className="bg-zinc-800/80" />

        <DropdownMenuItem onClick={() => setIsLayersViewOpen(true)} className="cursor-pointer">
          <Layers className="w-3.5 h-3.5 mr-2 text-purple-400" />
          <span>3D Dimension Stack Overlay</span>
        </DropdownMenuItem>

        <DropdownMenuItem onClick={onToggle3D} className="cursor-pointer">
          <Box className="w-3.5 h-3.5 mr-2 text-cyan-400" />
          <span>Flow 3D Spatial Visualizer</span>
        </DropdownMenuItem>

        <DropdownMenuSeparator className="bg-zinc-800/80" />

        <DropdownMenuItem onClick={handleRunReport} className="cursor-pointer">
          <ClipboardList className="w-3.5 h-3.5 mr-2 text-amber-300" />
          <span>Diagnostic Run Report Bundle</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
