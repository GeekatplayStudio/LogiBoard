"use client";

import React from "react";
import { useMenuCodeTarget, setMenuCodeTarget } from "./use-menu-preferences";
import {
  Code2,
  Copy,
  Download,
  FlaskConical,
  Check,
  Sparkles,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
} from "@/components/ui/dropdown-menu";
import { useNodeEditorStore } from "../use-node-editor-store";
import { generateCode, CODE_TARGETS } from "@/lib/codegen";
import { generateTestFile } from "@/lib/codegen/testgen";
import { toast } from "sonner";

export function CodeMenu() {
  const nodes = useNodeEditorStore((s) => s.nodes);
  const edges = useNodeEditorStore((s) => s.edges);
  const testPanel = useNodeEditorStore((s) => s.testPanel);
  const setTestPanel = useNodeEditorStore((s) => s.setTestPanel);

  const activeTarget = useMenuCodeTarget();

  const handleSelectTarget = (id: string, label: string) => {
    setMenuCodeTarget(id);
    toast.success(`Switched code target to ${label}`);
  };

  const handleCopyCode = async () => {
    const result = generateCode(nodes, edges, activeTarget);
    try {
      await navigator.clipboard.writeText(result.code);
      toast.success(`Copied ${activeTarget} code to clipboard`);
    } catch {
      toast.error("Failed to copy code to clipboard");
    }
  };

  const handleDownloadCode = () => {
    const targetObj = CODE_TARGETS.find((t) => t.id === activeTarget) || CODE_TARGETS[0];
    const ext = activeTarget === "python" || activeTarget === "micropython" ? "py"
      : activeTarget === "javascript" ? "js"
      : activeTarget === "typescript" ? "ts"
      : activeTarget === "cpp" ? "cpp"
      : activeTarget === "c" ? "c"
      : activeTarget === "rust" ? "rs"
      : activeTarget === "go" ? "go"
      : activeTarget === "ruby" ? "rb"
      : activeTarget === "php" ? "php" : "txt";

    const result = generateCode(nodes, edges, activeTarget);
    const blob = new Blob([result.code], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `logitensor_${activeTarget}_${Date.now()}.${ext}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success(`Downloaded ${targetObj.label} source file`);
  };

  const handleGenerateTests = () => {
    const testGen = generateTestFile(nodes, edges, activeTarget);
    setTestPanel({
      code: testGen.code,
      lines: testGen.lines,
      grammar: testGen.grammar,
      target: activeTarget,
    });
    toast.success(`Generated tests for ${activeTarget}`);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="px-2 py-1 text-xs font-medium text-zinc-300 hover:text-zinc-100 hover:bg-zinc-800/80 rounded transition-colors cursor-pointer outline-none select-none">
        Code
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-[260px] bg-zinc-950/95 border-zinc-800 text-zinc-200">
        {/* Target Language Submenu */}
        <DropdownMenuSub>
          <DropdownMenuSubTrigger className="cursor-pointer">
            <Code2 className="w-3.5 h-3.5 mr-2 text-orange-400" />
            <span>Target Language</span>
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent className="min-w-[220px] bg-zinc-950/95 border-zinc-800 text-zinc-200">
            {CODE_TARGETS.map((t) => {
              const isSelected = activeTarget === t.id;
              return (
                <DropdownMenuItem
                  key={t.id}
                  onClick={() => handleSelectTarget(t.id, t.label)}
                  className="cursor-pointer flex items-center justify-between"
                >
                  <span className={`text-xs ${isSelected ? "text-orange-400 font-bold" : "text-zinc-300"}`}>
                    {t.label}
                  </span>
                  {isSelected && <Check className="w-3.5 h-3.5 text-orange-400" />}
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuSubContent>
        </DropdownMenuSub>

        <DropdownMenuSeparator className="bg-zinc-800/80" />

        <DropdownMenuItem onClick={handleCopyCode} className="cursor-pointer">
          <Copy className="w-3.5 h-3.5 mr-2 text-zinc-300" />
          <span>Copy Active Code</span>
        </DropdownMenuItem>

        <DropdownMenuItem onClick={handleDownloadCode} className="cursor-pointer">
          <Download className="w-3.5 h-3.5 mr-2 text-zinc-300" />
          <span>Download Source File</span>
        </DropdownMenuItem>

        <DropdownMenuSeparator className="bg-zinc-800/80" />

        <DropdownMenuItem onClick={handleGenerateTests} className="cursor-pointer">
          <FlaskConical className="w-3.5 h-3.5 mr-2 text-violet-400" />
          <span>Generate Unit Test File</span>
        </DropdownMenuItem>

        {testPanel && (
          <DropdownMenuItem onClick={() => setTestPanel(null)} className="cursor-pointer text-zinc-400">
            <Sparkles className="w-3.5 h-3.5 mr-2 text-zinc-500" />
            <span>Close Test Code Pane</span>
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
