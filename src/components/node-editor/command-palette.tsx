"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  Play,
  Pause,
  StepForward,
  RotateCcw,
  Trash2,
  Download,
  Code2,
  Terminal,
  Settings,
  Search,
  Plus,
  Box,
  Compass,
} from "lucide-react";
import { useNodeEditorStore } from "./use-node-editor-store";
import { useSettingsStore } from "./store/settings-store";
import { NODE_DEFINITIONS } from "@/types/nodes";
import { CODE_TARGETS } from "@/lib/codegen";
import { toast } from "sonner";

interface CommandItem {
  id: string;
  label: string;
  category: "Execution" | "File" | "Verification" | "View" | "Target" | "Add Node";
  shortcut?: string;
  icon: React.ReactNode;
  action: () => void;
}

export default function CommandPalette({
  isOpen,
  onClose,
  onToggle3D,
  onToggleTerminal,
  onOpenFinder,
}: {
  isOpen: boolean;
  onClose: () => void;
  onToggle3D: () => void;
  onToggleTerminal: () => void;
  onOpenFinder: () => void;
}) {
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const runAll = useNodeEditorStore((s) => s.runAll);
  const setIsPaused = useNodeEditorStore((s) => s.setIsPaused);
  const isPaused = useNodeEditorStore((s) => s.isPaused);
  const stepOnce = useNodeEditorStore((s) => s.stepOnce);
  const resetExecutionStates = useNodeEditorStore((s) => s.resetExecutionStates);
  const clearBoard = useNodeEditorStore((s) => s.clearBoard);
  const saveToFile = useNodeEditorStore((s) => s.saveToFile);
  const addNode = useNodeEditorStore((s) => s.addNode);
  const setIsSettingsOpen = useSettingsStore((s) => s.setIsSettingsOpen);

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        setQuery("");
        setSelectedIndex(0);
        inputRef.current?.focus();
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  const commands = useMemo<CommandItem[]>(() => {
    const list: CommandItem[] = [
      {
        id: "run-all",
        label: "Engine: Run Flow",
        category: "Execution",
        shortcut: "F5",
        icon: <Play className="w-3.5 h-3.5 text-emerald-400" />,
        action: () => runAll(),
      },
      {
        id: "pause-resume",
        label: isPaused ? "Engine: Resume Execution" : "Engine: Pause Execution",
        category: "Execution",
        shortcut: "Pause",
        icon: <Pause className="w-3.5 h-3.5 text-amber-400" />,
        action: () => setIsPaused(!isPaused),
      },
      {
        id: "step-once",
        label: "Engine: Step Next Trigger",
        category: "Execution",
        shortcut: "F10",
        icon: <StepForward className="w-3.5 h-3.5 text-blue-400" />,
        action: () => stepOnce(),
      },
      {
        id: "reset-states",
        label: "Engine: Reset Node States",
        category: "Execution",
        icon: <RotateCcw className="w-3.5 h-3.5 text-zinc-400" />,
        action: () => resetExecutionStates(),
      },
      {
        id: "clear-canvas",
        label: "Canvas: Clear All Nodes & Wires",
        category: "File",
        icon: <Trash2 className="w-3.5 h-3.5 text-red-400" />,
        action: () => clearBoard(),
      },
      {
        id: "save-flow",
        label: "File: Export Flow as JSON",
        category: "File",
        shortcut: "Ctrl+S",
        icon: <Download className="w-3.5 h-3.5 text-zinc-300" />,
        action: () => saveToFile(),
      },
      {
        id: "find-nodes",
        label: "Canvas: Find Nodes on Canvas",
        category: "View",
        shortcut: "Ctrl+F",
        icon: <Search className="w-3.5 h-3.5 text-cyan-400" />,
        action: () => onOpenFinder(),
      },
      {
        id: "toggle-terminal",
        label: "View: Toggle Event Log & Terminal",
        category: "View",
        shortcut: "Ctrl+`",
        icon: <Terminal className="w-3.5 h-3.5 text-emerald-400" />,
        action: () => onToggleTerminal(),
      },
      {
        id: "toggle-3d",
        label: "View: Open 3D Multi-Layer Deck",
        category: "View",
        icon: <Box className="w-3.5 h-3.5 text-purple-400" />,
        action: () => onToggle3D(),
      },
      {
        id: "open-settings",
        label: "Settings: Configure LLM Cloud APIs (Gemini, OpenAI, Claude)",
        category: "View",
        shortcut: "Ctrl+,",
        icon: <Settings className="w-3.5 h-3.5 text-amber-400" />,
        action: () => setIsSettingsOpen(true),
      },
    ];

    // Add target switchers
    for (const t of CODE_TARGETS) {
      list.push({
        id: `target-${t.id}`,
        label: `Target Language: Switch to ${t.label}`,
        category: "Target",
        icon: <Code2 className="w-3.5 h-3.5 text-orange-400" />,
        action: () => {
          localStorage.setItem("logitensor-code-target", t.id);
          toast.success(`Switched code target to ${t.label}`);
        },
      });
    }

    // Add quick node add commands
    for (const [type, def] of Object.entries(NODE_DEFINITIONS)) {
      list.push({
        id: `add-node-${type}`,
        label: `Insert Node: ${def.label} (${def.category})`,
        category: "Add Node",
        icon: <Plus className="w-3.5 h-3.5 text-emerald-400" />,
        action: () => {
          addNode(type, 300, 200);
          toast.success(`Added ${def.label} to canvas`);
        },
      });
    }

    return list;
  }, [isPaused, runAll, setIsPaused, stepOnce, resetExecutionStates, clearBoard, saveToFile, onOpenFinder, onToggleTerminal, onToggle3D, setIsSettingsOpen, addNode]);

  const filtered = useMemo(() => {
    if (!query.trim()) return commands.slice(0, 30);
    const q = query.toLowerCase();
    return commands.filter((c) => c.label.toLowerCase().includes(q) || c.category.toLowerCase().includes(q)).slice(0, 40);
  }, [commands, query]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % Math.max(1, filtered.length));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + filtered.length) % Math.max(1, filtered.length));
    } else if (e.key === "Enter" && filtered.length > 0) {
      e.preventDefault();
      filtered[selectedIndex]?.action();
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-20 bg-black/60 backdrop-blur-sm animate-in fade-in duration-100"
      onClick={onClose}
    >
      <div
        className="bg-zinc-950/95 border border-zinc-800 rounded-xl shadow-2xl w-full max-w-xl overflow-hidden flex flex-col max-h-[60vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Box */}
        <div className="p-3 border-b border-zinc-900 flex items-center gap-2.5">
          <Compass className="w-4 h-4 text-amber-500 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Type a command or search nodes... (e.g. Run, Gemini, Math, Export)"
            className="w-full bg-transparent text-xs text-zinc-100 placeholder:text-zinc-600 focus:outline-none"
          />
          <kbd className="px-1.5 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-[10px] text-zinc-500 font-mono">
            ESC
          </kbd>
        </div>

        {/* Command List */}
        <div className="flex-1 overflow-y-auto p-1.5 space-y-0.5 scrollbar-thin">
          {filtered.length === 0 ? (
            <div className="p-6 text-center text-xs text-zinc-600">No matching commands found</div>
          ) : (
            filtered.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    item.action();
                    onClose();
                  }}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs transition-colors ${
                    isSelected ? "bg-amber-500/10 text-amber-300 border border-amber-500/30" : "text-zinc-300 hover:bg-zinc-900"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    {item.icon}
                    <span>{item.label}</span>
                  </div>
                  {item.shortcut && (
                    <kbd className="px-1.5 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-[10px] text-zinc-500 font-mono">
                      {item.shortcut}
                    </kbd>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
