"use client";

import React, { useState } from "react";
import { FolderTree, Boxes } from "lucide-react";
import LayerFileTree from "./sidebar/layer-file-tree";
import NodePalette from "./sidebar/node-palette";
import { useNodeEditorStore } from "./use-node-editor-store";
import { NODE_DEFINITIONS } from "@/types/nodes";

export default function Sidebar() {
  const [activeTab, setActiveTab] = useState<"files" | "nodes">("files");
  const layers = useNodeEditorStore((s) => s.layers);
  const totalNodesCount = Object.keys(NODE_DEFINITIONS).length;

  return (
    <aside className="w-full bg-zinc-950 border-r border-zinc-900 flex flex-col h-full z-10 select-none">
      {/* Visual Studio-Style Top Navigation Tabs */}
      <div className="flex items-center border-b border-zinc-900 bg-zinc-950 px-1 pt-1 gap-1">
        {/* Solution Explorer Tab */}
        <button
          onClick={() => setActiveTab("files")}
          className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-t-md transition border-t-2 ${
            activeTab === "files"
              ? "bg-zinc-900 text-purple-300 border-purple-500 shadow-sm"
              : "bg-transparent text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900/40 border-transparent"
          }`}
          title="Solution Explorer: Component files & 3D layers tree"
        >
          <FolderTree className="w-3.5 h-3.5" />
          <span>Solution</span>
          <span className="text-[10px] px-1 rounded-full bg-zinc-800 text-zinc-400 font-mono">
            {layers.length}
          </span>
        </button>

        {/* Node Toolbox Tab */}
        <button
          onClick={() => setActiveTab("nodes")}
          className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-t-md transition border-t-2 ${
            activeTab === "nodes"
              ? "bg-zinc-900 text-amber-300 border-amber-500 shadow-sm"
              : "bg-transparent text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900/40 border-transparent"
          }`}
          title="Toolbox: Searchable node catalog"
        >
          <Boxes className="w-3.5 h-3.5" />
          <span>Toolbox</span>
          <span className="text-[10px] px-1 rounded-full bg-zinc-800 text-zinc-400 font-mono">
            {totalNodesCount}
          </span>
        </button>
      </div>

      {/* Tab Contents */}
      <div className="flex-1 min-h-0 relative">
        {activeTab === "files" ? <LayerFileTree /> : <NodePalette />}
      </div>
    </aside>
  );
}
