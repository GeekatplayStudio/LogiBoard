"use client";

import React, { useState } from "react";
import {
  FlaskConical,
  Copy,
  Check,
  RefreshCw,
  X,
  Play,
  Download,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { useNodeEditorStore } from "./use-node-editor-store";
import { generateTestFile, type TestTier } from "@/lib/codegen/testgen";
import { runGeneratedTestSuite, type TestSuiteSummary } from "@/lib/test-runner";
import CodeViewer from "./code-viewer";

const TIERS: { id: TestTier; label: string }[] = [
  { id: "all", label: "All Tests" },
  { id: "unit", label: "Unit" },
  { id: "integration", label: "Integration" },
  { id: "e2e", label: "E2E" },
  { id: "mutation", label: "Mutation" },
];

export default function TestPanel() {
  const testPanel = useNodeEditorStore((s) => s.testPanel);
  const setTestPanel = useNodeEditorStore((s) => s.setTestPanel);
  const [copied, setCopied] = useState(false);
  const [activeTier, setActiveTier] = useState<TestTier>("all");
  const [isRunning, setIsRunning] = useState(false);
  const [summary, setSummary] = useState<TestSuiteSummary | null>(null);

  if (!testPanel) return null;

  const copy = async () => {
    await navigator.clipboard.writeText(testPanel.code);
    setCopied(true);
    toast.success("Test file copied");
    setTimeout(() => setCopied(false), 1200);
  };

  const regenerate = (tier: TestTier = activeTier) => {
    const { nodes, edges } = useNodeEditorStore.getState();
    const result = generateTestFile(nodes, edges, testPanel.target, tier);
    setTestPanel({
      code: result.code,
      lines: result.lines,
      grammar: result.grammar,
      target: result.target,
    });
    toast.success(`Generated ${tier.toUpperCase()} tests`);
  };

  const handleTierChange = (tier: TestTier) => {
    setActiveTier(tier);
    regenerate(tier);
  };

  const handleRunTests = async () => {
    setIsRunning(true);
    try {
      const { nodes, edges } = useNodeEditorStore.getState();
      const res = await runGeneratedTestSuite(nodes, edges, activeTier);
      setSummary(res);
      if (res.failed === 0) {
        toast.success(
          `All ${res.passed} tests passed! (${res.mutationScore}% mutation score in ${res.durationMs}ms)`
        );
      } else {
        toast.error(`${res.failed} test(s) failed — check terminal for details`);
      }
    } catch (e) {
      toast.error(`Test execution error: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setIsRunning(false);
    }
  };

  const downloadFile = () => {
    const isPy = testPanel.target === "python";
    const filename = isPy ? "test_board_logic.py" : "board-logic.test.ts";
    const blob = new Blob([testPanel.code], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Downloaded ${filename}`);
  };

  return (
    <div className="h-full flex flex-col bg-zinc-950 border-l border-t border-zinc-900 select-none">
      {/* Top Header */}
      <div className="h-8 shrink-0 flex items-center justify-between gap-2 px-2.5 border-b border-zinc-900 bg-zinc-950">
        <div className="flex items-center gap-1.5 min-w-0">
          <FlaskConical className="w-3.5 h-3.5 text-violet-400 shrink-0" />
          <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-300 truncate">
            Tests · {testPanel.target === "python" ? "pytest" : "vitest"}
          </span>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1">
          <button
            onClick={handleRunTests}
            disabled={isRunning}
            className="h-6 px-2 rounded bg-violet-600 hover:bg-violet-500 text-zinc-950 text-[10px] font-bold transition flex items-center gap-1 cursor-pointer disabled:opacity-50"
            title="Execute test suite in real-time and stream output to terminal"
          >
            {isRunning ? <Loader2 className="w-3 h-3 animate-spin" /> : <Play className="w-3 h-3 fill-zinc-950" />}
            Run Tests
          </button>
          <button
            onClick={() => regenerate(activeTier)}
            className="p-1 rounded text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition cursor-pointer"
            title="Regenerate tests from the current canvas graph"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={downloadFile}
            className="p-1 rounded text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition cursor-pointer"
            title="Download test file"
          >
            <Download className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={copy}
            className="p-1 rounded text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition cursor-pointer"
            title="Copy test file to clipboard"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
          <button
            onClick={() => setTestPanel(null)}
            className="p-1 rounded text-zinc-500 hover:text-red-300 hover:bg-zinc-800 transition cursor-pointer"
            title="Close the test pane"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Tier Filter Tabs */}
      <div className="h-6 shrink-0 flex items-center gap-1 px-2 border-b border-zinc-900/80 bg-zinc-900/30">
        {TIERS.map((t) => {
          const isActive = activeTier === t.id;
          return (
            <button
              key={t.id}
              onClick={() => handleTierChange(t.id)}
              className={`px-2 py-0.5 rounded text-[9px] font-semibold transition cursor-pointer ${
                isActive
                  ? "bg-violet-500/20 text-violet-300 border border-violet-500/40"
                  : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              {t.label}
            </button>
          );
        })}

        {/* Live Telemetry Summary */}
        {summary && (
          <div className="ml-auto flex items-center gap-1.5 text-[9px] font-mono text-zinc-400">
            {summary.failed === 0 ? (
              <span className="flex items-center gap-1 text-emerald-400">
                <CheckCircle2 className="w-3 h-3" />
                {summary.passed}/{summary.total} Pass
              </span>
            ) : (
              <span className="flex items-center gap-1 text-red-400">
                <AlertTriangle className="w-3 h-3" />
                {summary.failed} Fail
              </span>
            )}
            <span className="text-zinc-600">·</span>
            <span className="flex items-center gap-0.5 text-amber-400">
              <ShieldCheck className="w-3 h-3" />
              {summary.mutationScore}% Mutants Killed
            </span>
            <span className="text-zinc-600">·</span>
            <span>{summary.durationMs}ms</span>
          </div>
        )}
      </div>

      {/* Code Display */}
      <div className="flex-1 min-h-0 overflow-hidden">
        <CodeViewer
          lines={testPanel.lines}
          grammar={testPanel.grammar}
          breakpoints={{}}
          onToggleBreakpoint={() => {}}
          nodeValues={{}}
        />
      </div>
    </div>
  );
}
