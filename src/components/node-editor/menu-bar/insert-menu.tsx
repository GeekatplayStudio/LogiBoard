"use client";

import React from "react";
import {
  Plus,
  PlayCircle,
  Binary,
  Calculator,
  FileText,
  ListTree,
  Bot,
  Brain,
  Radio,
  FlaskConical,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
} from "@/components/ui/dropdown-menu";
import { useNodeEditorStore } from "../use-node-editor-store";
import { NODE_DEFINITIONS } from "@/types/nodes";

interface CategoryGroup {
  name: string;
  icon: React.ReactNode;
  categoryKey: string;
}

const CATEGORIES: CategoryGroup[] = [
  { name: "Inputs & Triggers", categoryKey: "Inputs", icon: <PlayCircle className="w-3.5 h-3.5 text-emerald-400" /> },
  { name: "Logic & Control Flow", categoryKey: "Logic", icon: <Binary className="w-3.5 h-3.5 text-indigo-400" /> },
  { name: "Math & Numbers", categoryKey: "Math", icon: <Calculator className="w-3.5 h-3.5 text-blue-400" /> },
  { name: "Data & Text", categoryKey: "Data & Text", icon: <FileText className="w-3.5 h-3.5 text-amber-400" /> },
  { name: "Lists & Collections", categoryKey: "Lists", icon: <ListTree className="w-3.5 h-3.5 text-lime-400" /> },
  { name: "AI & LLM Scripts", categoryKey: "AI & Scripts", icon: <Bot className="w-3.5 h-3.5 text-rose-400" /> },
  { name: "Neural Networks & AI Models", categoryKey: "Neural Network", icon: <Brain className="w-3.5 h-3.5 text-pink-400" /> },
  { name: "Hardware & Device Lab", categoryKey: "Device Lab", icon: <Radio className="w-3.5 h-3.5 text-cyan-400" /> },
  { name: "Outputs & Verification", categoryKey: "Outputs", icon: <FlaskConical className="w-3.5 h-3.5 text-violet-400" /> },
];

export function InsertMenu() {
  const addNode = useNodeEditorStore((s) => s.addNode);

  const handleAdd = (type: string) => {
    // Drop in center area
    const offset = (useNodeEditorStore.getState().nodes.length % 5) * 10 - 20;
    addNode(type, 320 + offset, 220 + offset);
  };

  const getNodesByCategory = (category: string) => {
    return Object.entries(NODE_DEFINITIONS).filter(([, def]) => {
      if (category === "Neural Network") {
        return def.category === "Neural Network" || def.category === "AI Model";
      }
      if (category === "Logic") {
        return def.category === "Logic" || def.category === "Control Flow";
      }
      if (category === "Math") {
        return def.category === "Math & Compare";
      }
      return def.category === category;
    });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="px-2 py-1 text-xs font-medium text-zinc-300 hover:text-zinc-100 hover:bg-zinc-800/80 rounded transition-colors cursor-pointer outline-none select-none">
        Insert
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-[260px] bg-zinc-950/95 border-zinc-800 text-zinc-200">
        {CATEGORIES.map((cat) => {
          const nodes = getNodesByCategory(cat.categoryKey);
          if (nodes.length === 0) return null;
          return (
            <DropdownMenuSub key={cat.categoryKey}>
              <DropdownMenuSubTrigger className="cursor-pointer">
                <span className="mr-2">{cat.icon}</span>
                <span>{cat.name}</span>
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="min-w-[260px] max-h-[380px] overflow-y-auto bg-zinc-950/95 border-zinc-800 text-zinc-200">
                {nodes.map(([type, def]) => (
                  <DropdownMenuItem
                    key={type}
                    onClick={() => handleAdd(type)}
                    className="cursor-pointer flex items-center justify-between"
                  >
                    <span className="text-xs text-zinc-200">{def.label}</span>
                    <Plus className="w-3 h-3 text-zinc-500 hover:text-emerald-400" />
                  </DropdownMenuItem>
                ))}
              </DropdownMenuSubContent>
            </DropdownMenuSub>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
