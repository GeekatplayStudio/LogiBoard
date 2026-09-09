"use client";

import React from "react";
import {
  Undo,
  Redo,
  Copy,
  Clipboard,
  CheckSquare,
  Square,
  Trash2,
  RotateCcw,
  Settings,
  CircleDot,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
} from "@/components/ui/dropdown-menu";
import { useNodeEditorStore } from "../use-node-editor-store";
import { useSettingsStore } from "../store/settings-store";

export function EditMenu() {
  const copySelectedNodes = useNodeEditorStore((s) => s.copySelectedNodes);
  const pasteClipboard = useNodeEditorStore((s) => s.pasteClipboard);
  const selectAllNodes = useNodeEditorStore((s) => s.selectAllNodes);
  const deselectAllNodes = useNodeEditorStore((s) => s.deselectAllNodes);
  const deleteSelectedNodes = useNodeEditorStore((s) => s.deleteSelectedNodes);
  const clearBoard = useNodeEditorStore((s) => s.clearBoard);
  const resetExecutionStates = useNodeEditorStore((s) => s.resetExecutionStates);
  const clearBreakpoints = useNodeEditorStore((s) => s.clearBreakpoints);
  const setIsSettingsOpen = useSettingsStore((s) => s.setIsSettingsOpen);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="px-2 py-1 text-xs font-medium text-zinc-300 hover:text-zinc-100 hover:bg-zinc-800/80 rounded transition-colors cursor-pointer outline-none select-none">
        Edit
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-[260px] bg-zinc-950/95 border-zinc-800 text-zinc-200">
        <DropdownMenuItem disabled className="cursor-pointer text-zinc-500">
          <Undo className="w-3.5 h-3.5 mr-2" />
          <span>Undo</span>
          <DropdownMenuShortcut>Ctrl+Z</DropdownMenuShortcut>
        </DropdownMenuItem>

        <DropdownMenuItem disabled className="cursor-pointer text-zinc-500">
          <Redo className="w-3.5 h-3.5 mr-2" />
          <span>Redo</span>
          <DropdownMenuShortcut>Ctrl+Y</DropdownMenuShortcut>
        </DropdownMenuItem>

        <DropdownMenuSeparator className="bg-zinc-800/80" />

        <DropdownMenuItem onClick={copySelectedNodes} className="cursor-pointer">
          <Copy className="w-3.5 h-3.5 mr-2 text-zinc-300" />
          <span>Copy Selected Nodes</span>
          <DropdownMenuShortcut>Ctrl+C</DropdownMenuShortcut>
        </DropdownMenuItem>

        <DropdownMenuItem onClick={pasteClipboard} className="cursor-pointer">
          <Clipboard className="w-3.5 h-3.5 mr-2 text-zinc-300" />
          <span>Paste Nodes</span>
          <DropdownMenuShortcut>Ctrl+V</DropdownMenuShortcut>
        </DropdownMenuItem>

        <DropdownMenuItem onClick={selectAllNodes} className="cursor-pointer">
          <CheckSquare className="w-3.5 h-3.5 mr-2 text-amber-400" />
          <span>Select All Nodes</span>
          <DropdownMenuShortcut>Ctrl+A</DropdownMenuShortcut>
        </DropdownMenuItem>

        <DropdownMenuItem onClick={deselectAllNodes} className="cursor-pointer">
          <Square className="w-3.5 h-3.5 mr-2 text-zinc-400" />
          <span>Deselect All</span>
          <DropdownMenuShortcut>Esc</DropdownMenuShortcut>
        </DropdownMenuItem>

        <DropdownMenuItem onClick={deleteSelectedNodes} className="cursor-pointer text-red-400 hover:text-red-300">
          <Trash2 className="w-3.5 h-3.5 mr-2" />
          <span>Delete Selected Nodes</span>
          <DropdownMenuShortcut>Del</DropdownMenuShortcut>
        </DropdownMenuItem>

        <DropdownMenuItem onClick={clearBoard} className="cursor-pointer text-red-400 hover:text-red-300">
          <Trash2 className="w-3.5 h-3.5 mr-2" />
          <span>Clear Canvas</span>
        </DropdownMenuItem>

        <DropdownMenuSeparator className="bg-zinc-800/80" />

        <DropdownMenuItem onClick={resetExecutionStates} className="cursor-pointer">
          <RotateCcw className="w-3.5 h-3.5 mr-2 text-zinc-300" />
          <span>Reset Execution States</span>
        </DropdownMenuItem>

        <DropdownMenuItem onClick={clearBreakpoints} className="cursor-pointer">
          <CircleDot className="w-3.5 h-3.5 mr-2 text-zinc-400" />
          <span>Clear Breakpoints</span>
        </DropdownMenuItem>

        <DropdownMenuSeparator className="bg-zinc-800/80" />

        <DropdownMenuItem onClick={() => setIsSettingsOpen(true)} className="cursor-pointer">
          <Settings className="w-3.5 h-3.5 mr-2 text-amber-400" />
          <span>Preferences & API Keys...</span>
          <DropdownMenuShortcut>Ctrl+,</DropdownMenuShortcut>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
