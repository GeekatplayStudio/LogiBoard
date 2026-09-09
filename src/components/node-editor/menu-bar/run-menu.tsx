"use client";

import React from "react";
import {
  Play,
  Pause,
  StepForward,
  FlaskConical,
  RotateCcw,
  Timer,
  Repeat,
  Trash2,
  Check,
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
import { clearLog } from "@/lib/debug-log";
import { toast } from "sonner";

const DELAY_OPTIONS = [
  { label: "0 ms (Instant)", value: 0 },
  { label: "50 ms (Fast)", value: 50 },
  { label: "100 ms", value: 100 },
  { label: "250 ms (Smooth)", value: 250 },
  { label: "500 ms (Watch Steps)", value: 500 },
  { label: "1000 ms (Slow)", value: 1000 },
  { label: "2000 ms (Super Slow)", value: 2000 },
];

const LOOP_OPTIONS = [1, 2, 5, 10, 25, 50, 100];

export function RunMenu() {
  const isRunning = useNodeEditorStore((s) => s.isRunning);
  const runAll = useNodeEditorStore((s) => s.runAll);
  const runTests = useNodeEditorStore((s) => s.runTests);
  const isPaused = useNodeEditorStore((s) => s.isPaused);
  const setIsPaused = useNodeEditorStore((s) => s.setIsPaused);
  const stepOnce = useNodeEditorStore((s) => s.stepOnce);
  const resetExecutionStates = useNodeEditorStore((s) => s.resetExecutionStates);
  const stepDelayMs = useNodeEditorStore((s) => s.stepDelayMs);
  const setStepDelayMs = useNodeEditorStore((s) => s.setStepDelayMs);
  const runLoops = useNodeEditorStore((s) => s.runLoops);
  const setRunLoops = useNodeEditorStore((s) => s.setRunLoops);

  const handleClearLogs = () => {
    clearLog();
    toast.success("Event and execution logs cleared");
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="px-2 py-1 text-xs font-medium text-zinc-300 hover:text-zinc-100 hover:bg-zinc-800/80 rounded transition-colors cursor-pointer outline-none select-none">
        Run
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-[260px] bg-zinc-950/95 border-zinc-800 text-zinc-200">
        <DropdownMenuItem onClick={runAll} disabled={isRunning} className="cursor-pointer">
          <Play className="w-3.5 h-3.5 mr-2 text-emerald-400 fill-current" />
          <span>Run Flow</span>
          <DropdownMenuShortcut>F5</DropdownMenuShortcut>
        </DropdownMenuItem>

        <DropdownMenuItem onClick={runTests} disabled={isRunning} className="cursor-pointer">
          <FlaskConical className="w-3.5 h-3.5 mr-2 text-violet-400" />
          <span>Run Verification Tests</span>
          <DropdownMenuShortcut>Shift+F5</DropdownMenuShortcut>
        </DropdownMenuItem>

        <DropdownMenuItem onClick={() => setIsPaused(!isPaused)} className="cursor-pointer">
          {isPaused ? (
            <Play className="w-3.5 h-3.5 mr-2 text-amber-400" />
          ) : (
            <Pause className="w-3.5 h-3.5 mr-2 text-amber-400" />
          )}
          <span>{isPaused ? "Resume Execution" : "Pause Trigger Flow"}</span>
          <DropdownMenuShortcut>Pause</DropdownMenuShortcut>
        </DropdownMenuItem>

        <DropdownMenuItem onClick={stepOnce} disabled={!isPaused} className="cursor-pointer">
          <StepForward className="w-3.5 h-3.5 mr-2 text-blue-400" />
          <span>Step Next Trigger Hop</span>
          <DropdownMenuShortcut>F10</DropdownMenuShortcut>
        </DropdownMenuItem>

        <DropdownMenuItem onClick={resetExecutionStates} className="cursor-pointer">
          <RotateCcw className="w-3.5 h-3.5 mr-2 text-zinc-400" />
          <span>Reset Execution States</span>
        </DropdownMenuItem>

        <DropdownMenuSeparator className="bg-zinc-800/80" />

        {/* Step Delay Submenu */}
        <DropdownMenuSub>
          <DropdownMenuSubTrigger className="cursor-pointer">
            <Timer className="w-3.5 h-3.5 mr-2 text-amber-400" />
            <span>Pacing Delay ({stepDelayMs}ms)</span>
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent className="min-w-[220px] bg-zinc-950/95 border-zinc-800 text-zinc-200">
            {DELAY_OPTIONS.map((opt) => {
              const isSelected = stepDelayMs === opt.value;
              return (
                <DropdownMenuItem
                  key={opt.value}
                  onClick={() => setStepDelayMs(opt.value)}
                  className="cursor-pointer flex items-center justify-between"
                >
                  <span className={`text-xs ${isSelected ? "text-amber-400 font-bold" : "text-zinc-300"}`}>
                    {opt.label}
                  </span>
                  {isSelected && <Check className="w-3.5 h-3.5 text-amber-400" />}
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuSubContent>
        </DropdownMenuSub>

        {/* Loop Count Submenu */}
        <DropdownMenuSub>
          <DropdownMenuSubTrigger className="cursor-pointer">
            <Repeat className="w-3.5 h-3.5 mr-2 text-zinc-400" />
            <span>Flow Loops ({runLoops}x)</span>
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent className="min-w-[200px] bg-zinc-950/95 border-zinc-800 text-zinc-200">
            {LOOP_OPTIONS.map((loops) => {
              const isSelected = runLoops === loops;
              return (
                <DropdownMenuItem
                  key={loops}
                  onClick={() => setRunLoops(loops)}
                  className="cursor-pointer flex items-center justify-between"
                >
                  <span className={`text-xs ${isSelected ? "text-amber-400 font-bold" : "text-zinc-300"}`}>
                    {loops} {loops === 1 ? "Loop" : "Loops"}
                  </span>
                  {isSelected && <Check className="w-3.5 h-3.5 text-amber-400" />}
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuSubContent>
        </DropdownMenuSub>

        <DropdownMenuSeparator className="bg-zinc-800/80" />

        <DropdownMenuItem onClick={handleClearLogs} className="cursor-pointer text-zinc-400 hover:text-red-400">
          <Trash2 className="w-3.5 h-3.5 mr-2" />
          <span>Clear Execution Logs</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
