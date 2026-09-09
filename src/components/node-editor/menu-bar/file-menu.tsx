"use client";

import React, { useRef } from "react";
import {
  FileCode,
  FilePlus,
  FolderOpen,
  History,
  Save,
  FileDown,
  Layers,
  Sparkles,
  ClipboardCopy,
  ClipboardPaste,
  ClipboardList,
  Trash2,
  ChevronRight,
  Code,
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
import { clearRecentFiles } from "@/lib/recent-files";
import { WORKFLOW_TEMPLATES } from "@/lib/templates";
import { generateCode } from "@/lib/codegen";
import { getLogEntries } from "@/lib/debug-log";
import { buildRunReport, downloadRunReport } from "@/lib/run-report";
import { toast } from "sonner";
import { useRecentMenuFiles } from "./use-menu-preferences";

function formatTimeAgo(timestamp: number): string {
  const diff = Date.now() - timestamp;
  if (diff < 60_000) return "Just now";
  if (diff < 3600_000) return `${Math.floor(diff / 60_000)}m ago`;
  if (diff < 86400_000) return `${Math.floor(diff / 3600_000)}h ago`;
  return `${Math.floor(diff / 86400_000)}d ago`;
}

export function FileMenu() {
  const nodes = useNodeEditorStore((s) => s.nodes);
  const edges = useNodeEditorStore((s) => s.edges);
  const lastRun = useNodeEditorStore((s) => s.lastRun);
  const clearBoard = useNodeEditorStore((s) => s.clearBoard);
  const addLayer = useNodeEditorStore((s) => s.addLayer);
  const saveToFile = useNodeEditorStore((s) => s.saveToFile);
  const saveAsToFile = useNodeEditorStore((s) => s.saveAsToFile);
  const loadFromFile = useNodeEditorStore((s) => s.loadFromFile);
  const copyFlowJson = useNodeEditorStore((s) => s.copyFlowJson);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const recentFiles = useRecentMenuFiles();

  const handleNewFlow = () => {
    if (nodes.length > 0) {
      if (window.confirm("Start a new flow? Unsaved changes on current canvas will be discarded.")) {
        clearBoard();
      }
    } else {
      clearBoard();
    }
  };

  const handleOpenFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        loadFromFile(content, file.name);
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleSaveAs = () => {
    const customName = window.prompt("Enter filename for algorithm export:", `flow_${Date.now()}`);
    if (customName) {
      saveAsToFile(customName);
    }
  };

  const handleExportCode = (targetId: string, ext: string) => {
    const result = generateCode(nodes, edges, targetId);
    const blob = new Blob([result.code], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `logitensor_export_${targetId}_${Date.now()}.${ext}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success(`Exported ${targetId} source code`);
  };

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

  const handlePasteFromClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (!text.trim()) {
        toast.error("Clipboard is empty");
        return;
      }
      loadFromFile(text, "Pasted Flow");
    } catch {
      toast.error("Unable to read clipboard contents. Check browser permissions.");
    }
  };

  return (
    <>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleOpenFile}
        accept=".json"
        className="hidden"
      />
      <DropdownMenu>
        <DropdownMenuTrigger className="px-2 py-1 text-xs font-medium text-zinc-300 hover:text-zinc-100 hover:bg-zinc-800/80 rounded transition-colors cursor-pointer outline-none select-none">
          File
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="min-w-[260px] bg-zinc-950/95 border-zinc-800 text-zinc-200">
          <DropdownMenuItem onClick={handleNewFlow} className="cursor-pointer">
            <FilePlus className="w-3.5 h-3.5 mr-2 text-emerald-400" />
            <span>New Flow</span>
            <DropdownMenuShortcut>Ctrl+N</DropdownMenuShortcut>
          </DropdownMenuItem>

          <DropdownMenuItem onClick={() => addLayer()} className="cursor-pointer">
            <Layers className="w-3.5 h-3.5 mr-2 text-cyan-400" />
            <span>New Dimension Layer</span>
            <DropdownMenuShortcut>Ctrl+Shift+N</DropdownMenuShortcut>
          </DropdownMenuItem>

          <DropdownMenuSeparator className="bg-zinc-800/80" />

          <DropdownMenuItem onClick={() => fileInputRef.current?.click()} className="cursor-pointer">
            <FolderOpen className="w-3.5 h-3.5 mr-2 text-amber-400" />
            <span>Open Flow File...</span>
            <DropdownMenuShortcut>Ctrl+O</DropdownMenuShortcut>
          </DropdownMenuItem>

          {/* Recent Files Submenu */}
          <DropdownMenuSub>
            <DropdownMenuSubTrigger className="cursor-pointer">
              <History className="w-3.5 h-3.5 mr-2 text-purple-400" />
              <span>Open Recent</span>
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent className="min-w-[300px] bg-zinc-950/95 border-zinc-800 text-zinc-200">
              {recentFiles.length === 0 ? (
                <DropdownMenuItem disabled className="text-zinc-500 italic">
                  No recent files
                </DropdownMenuItem>
              ) : (
                <>
                  {recentFiles.map((rf) => (
                    <DropdownMenuItem
                      key={rf.id}
                      onClick={() => loadFromFile(rf.payload, rf.name)}
                      className="cursor-pointer flex items-center justify-between gap-4"
                    >
                      <span className="text-xs text-zinc-200 truncate max-w-[190px]">{rf.name}</span>
                      <span className="text-[10px] text-zinc-500 shrink-0">{rf.nodeCount} nodes • {formatTimeAgo(rf.timestamp)}</span>
                    </DropdownMenuItem>
                  ))}
                  <DropdownMenuSeparator className="bg-zinc-800/80" />
                  <DropdownMenuItem onClick={clearRecentFiles} className="cursor-pointer text-red-400 hover:text-red-300">
                    <Trash2 className="w-3.5 h-3.5 mr-2" />
                    <span>Clear Recent History</span>
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuSubContent>
          </DropdownMenuSub>

          {/* Example Templates Submenu */}
          <DropdownMenuSub>
            <DropdownMenuSubTrigger className="cursor-pointer">
              <Sparkles className="w-3.5 h-3.5 mr-2 text-cyan-300" />
              <span>Example Templates</span>
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent className="min-w-[340px] bg-zinc-950/95 border-zinc-800 text-zinc-200">
              {WORKFLOW_TEMPLATES.map((tmpl) => (
                <DropdownMenuItem
                  key={tmpl.id}
                  onClick={() => loadFromFile(tmpl.jsonContent, tmpl.name)}
                  className="cursor-pointer flex flex-col items-start py-2 gap-0.5"
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="text-xs font-semibold text-zinc-200">{tmpl.name}</span>
                    <span className="text-[10px] font-mono text-cyan-400">{tmpl.nodeCount} nodes</span>
                  </div>
                  <span className="text-[10px] text-zinc-400 line-clamp-1">{tmpl.description}</span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuSubContent>
          </DropdownMenuSub>

          <DropdownMenuSeparator className="bg-zinc-800/80" />

          <DropdownMenuItem onClick={saveToFile} className="cursor-pointer">
            <Save className="w-3.5 h-3.5 mr-2 text-zinc-300" />
            <span>Save Flow</span>
            <DropdownMenuShortcut>Ctrl+S</DropdownMenuShortcut>
          </DropdownMenuItem>

          <DropdownMenuItem onClick={handleSaveAs} className="cursor-pointer">
            <FileDown className="w-3.5 h-3.5 mr-2 text-zinc-300" />
            <span>Save As...</span>
            <DropdownMenuShortcut>Ctrl+Shift+S</DropdownMenuShortcut>
          </DropdownMenuItem>

          <DropdownMenuItem onClick={handleRunReport} className="cursor-pointer">
            <ClipboardList className="w-3.5 h-3.5 mr-2 text-amber-300" />
            <span>Export Diagnostic Report</span>
          </DropdownMenuItem>

          {/* Export Code Submenu */}
          <DropdownMenuSub>
            <DropdownMenuSubTrigger className="cursor-pointer">
              <Code className="w-3.5 h-3.5 mr-2 text-orange-400" />
              <span>Export Code File</span>
              <ChevronRight className="w-3.5 h-3.5 ml-auto text-zinc-500" />
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent className="min-w-[200px] bg-zinc-950/95 border-zinc-800 text-zinc-200">
              <DropdownMenuItem onClick={() => handleExportCode("python", "py")} className="cursor-pointer">
                <FileCode className="w-3.5 h-3.5 mr-2 text-blue-400" />
                <span>Python (.py)</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExportCode("typescript", "ts")} className="cursor-pointer">
                <FileCode className="w-3.5 h-3.5 mr-2 text-blue-300" />
                <span>TypeScript (.ts)</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExportCode("cpp", "cpp")} className="cursor-pointer">
                <FileCode className="w-3.5 h-3.5 mr-2 text-red-400" />
                <span>C++ (.cpp)</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExportCode("c", "c")} className="cursor-pointer">
                <FileCode className="w-3.5 h-3.5 mr-2 text-teal-400" />
                <span>C (Arduino) (.c)</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExportCode("rust", "rs")} className="cursor-pointer">
                <FileCode className="w-3.5 h-3.5 mr-2 text-amber-500" />
                <span>Rust (.rs)</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExportCode("micropython", "py")} className="cursor-pointer">
                <FileCode className="w-3.5 h-3.5 mr-2 text-yellow-400" />
                <span>MicroPython (.py)</span>
              </DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>

          <DropdownMenuSeparator className="bg-zinc-800/80" />

          <DropdownMenuItem onClick={() => copyFlowJson()} className="cursor-pointer">
            <ClipboardCopy className="w-3.5 h-3.5 mr-2 text-zinc-300" />
            <span>Copy Flow JSON</span>
            <DropdownMenuShortcut>Ctrl+Shift+C</DropdownMenuShortcut>
          </DropdownMenuItem>

          <DropdownMenuItem onClick={handlePasteFromClipboard} className="cursor-pointer">
            <ClipboardPaste className="w-3.5 h-3.5 mr-2 text-zinc-300" />
            <span>Paste Flow from Clipboard</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}
