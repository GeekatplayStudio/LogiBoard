"use client";

import React from "react";
import {
  HelpCircle,
  Info,
  Keyboard,
  GitBranch,
  ExternalLink,
  Bug,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

export function HelpMenu({
  onHelp,
  onAbout,
  onOpenCommandPalette,
}: {
  onHelp: () => void;
  onAbout: () => void;
  onOpenCommandPalette: () => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="px-2 py-1 text-xs font-medium text-zinc-300 hover:text-zinc-100 hover:bg-zinc-800/80 rounded transition-colors cursor-pointer outline-none select-none">
        Help
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-[240px] bg-zinc-950/95 border-zinc-800 text-zinc-200">
        <DropdownMenuItem onClick={onHelp} className="cursor-pointer">
          <HelpCircle className="w-3.5 h-3.5 mr-2 text-cyan-400" />
          <span>Documentation & Guide</span>
        </DropdownMenuItem>

        <DropdownMenuItem onClick={onAbout} className="cursor-pointer">
          <Info className="w-3.5 h-3.5 mr-2 text-amber-400" />
          <span>About LogiTensor</span>
        </DropdownMenuItem>

        <DropdownMenuSeparator className="bg-zinc-800/80" />

        <DropdownMenuItem onClick={onOpenCommandPalette} className="cursor-pointer">
          <Keyboard className="w-3.5 h-3.5 mr-2 text-purple-400" />
          <span>Keyboard Shortcuts</span>
        </DropdownMenuItem>

        <DropdownMenuItem
          onClick={() => window.open("https://github.com/GeekatplayStudio/LogiTensor", "_blank")}
          className="cursor-pointer"
        >
          <GitBranch className="w-3.5 h-3.5 mr-2 text-zinc-300" />
          <span>GitHub Repository</span>
          <ExternalLink className="w-3 h-3 ml-auto text-zinc-500" />
        </DropdownMenuItem>

        <DropdownMenuItem
          onClick={() => window.open("https://github.com/GeekatplayStudio/LogiTensor/issues", "_blank")}
          className="cursor-pointer"
        >
          <Bug className="w-3.5 h-3.5 mr-2 text-red-400" />
          <span>Report an Issue</span>
          <ExternalLink className="w-3 h-3 ml-auto text-zinc-500" />
        </DropdownMenuItem>

        <DropdownMenuSeparator className="bg-zinc-800/80" />

        <div className="px-2 py-1 text-[10px] text-zinc-500 font-mono">
          LogiTensor Visual Studio v2.0
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
