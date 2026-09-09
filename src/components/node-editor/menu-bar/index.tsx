"use client";

import React from "react";
import { FileMenu } from "./file-menu";
import { EditMenu } from "./edit-menu";
import { ViewMenu } from "./view-menu";
import { InsertMenu } from "./insert-menu";
import { RunMenu } from "./run-menu";
import { CodeMenu } from "./code-menu";
import { ToolsMenu } from "./tools-menu";
import { HelpMenu } from "./help-menu";

export interface AppMenuBarProps {
  onHelp: () => void;
  onAbout: () => void;
  onToggle3D: () => void;
  onToggleTerminal: () => void;
  onOpenFinder: () => void;
  onOpenCommandPalette: () => void;
}

export function AppMenuBar({
  onHelp,
  onAbout,
  onToggle3D,
  onToggleTerminal,
  onOpenFinder,
  onOpenCommandPalette,
}: AppMenuBarProps) {
  return (
    <nav className="flex items-center gap-0.5 select-none" aria-label="Application Menu Bar">
      <FileMenu />
      <EditMenu />
      <ViewMenu
        onToggleTerminal={onToggleTerminal}
        onOpenFinder={onOpenFinder}
        onToggle3D={onToggle3D}
        onOpenCommandPalette={onOpenCommandPalette}
      />
      <InsertMenu />
      <RunMenu />
      <CodeMenu />
      <ToolsMenu
        onOpenCommandPalette={onOpenCommandPalette}
        onOpenFinder={onOpenFinder}
        onToggle3D={onToggle3D}
      />
      <HelpMenu
        onHelp={onHelp}
        onAbout={onAbout}
        onOpenCommandPalette={onOpenCommandPalette}
      />
    </nav>
  );
}

export default AppMenuBar;
