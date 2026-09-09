"use client";

import React, { useState, useMemo, useRef } from "react";
import { useNodeEditorStore } from "../use-node-editor-store";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Folder,
  FolderOpen,
  FileCode2,
  FileText,
  FilePlus,
  FolderPlus,
  FolderInput,
  Trash2,
  Copy,
  Edit2,
  ChevronRight,
  ChevronDown,
  Layers,
  Search,
  Check,
  X,
  ArrowUpRight,
  ArrowDownLeft,
  Sparkles,
  Download,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { SAMPLE_ROBOTICS_PROJECT } from "@/lib/sample-projects/autonomous-robotics-project";

export default function LayerFileTree() {
  const layers = useNodeEditorStore((s) => s.layers);
  const activeLayerId = useNodeEditorStore((s) => s.activeLayerId);
  const selectLayer = useNodeEditorStore((s) => s.selectLayer);
  const addLayer = useNodeEditorStore((s) => s.addLayer);
  const duplicateLayer = useNodeEditorStore((s) => s.duplicateLayer);
  const deleteLayer = useNodeEditorStore((s) => s.deleteLayer);
  const renameLayer = useNodeEditorStore((s) => s.renameLayer);
  const setLayerFolder = useNodeEditorStore((s) => s.setLayerFolder);
  const setIsLayersViewOpen = useNodeEditorStore((s) => s.setIsLayersViewOpen);
  const saveToFile = useNodeEditorStore((s) => s.saveToFile);
  const loadFromFile = useNodeEditorStore((s) => s.loadFromFile);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [search, setSearch] = useState("");
  const [collapsedFolders, setCollapsedFolders] = useState<Record<string, boolean>>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [newFolderInput, setNewFolderInput] = useState<string | null>(null);
  const [customFolders, setCustomFolders] = useState<string[]>([]);

  // Compute dependency telemetry (exports & imports) per layer
  const layerStats = useMemo(() => {
    const stats: Record<string, { exports: number; imports: number; nodes: number }> = {};
    layers.forEach((l) => {
      let exports = 0;
      let imports = 0;
      l.nodes.forEach((n) => {
        if (n.type === "layerOutputNode") exports++;
        if (n.type === "layerInputNode") imports++;
      });
      stats[l.id] = { exports, imports, nodes: l.nodes.length };
    });
    return stats;
  }, [layers]);

  // Group layers into folders
  const { folderMap, rootLayers, allFolders } = useMemo(() => {
    const folders: Record<string, typeof layers> = {};
    const root: typeof layers = [];
    const discovered = new Set<string>(customFolders);

    layers.forEach((l) => {
      const f = (l.folder || "").trim();
      if (f) {
        discovered.add(f);
        if (!folders[f]) folders[f] = [];
        if (
          search === "" ||
          l.name.toLowerCase().includes(search.toLowerCase()) ||
          f.toLowerCase().includes(search.toLowerCase())
        ) {
          folders[f].push(l);
        }
      } else {
        if (search === "" || l.name.toLowerCase().includes(search.toLowerCase())) {
          root.push(l);
        }
      }
    });

    return {
      folderMap: folders,
      rootLayers: root,
      allFolders: Array.from(discovered),
    };
  }, [layers, customFolders, search]);

  const toggleFolder = (folder: string) => {
    setCollapsedFolders((prev) => ({ ...prev, [folder]: !prev[folder] }));
  };

  const handleStartRename = (id: string, currentName: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(id);
    setEditName(currentName);
  };

  const handleSaveRename = (id: string, e?: React.FormEvent) => {
    e?.preventDefault();
    if (editName.trim()) {
      renameLayer(id, editName.trim());
      toast.success("Renamed component file");
    }
    setEditingId(null);
  };

  const handleCreateFile = (targetFolder: string = "") => {
    const ext = targetFolder.toLowerCase().includes("python") ? ".py" : ".ts";
    const count = layers.length + 1;
    const name = `Component${count}${ext}`;
    addLayer(targetFolder, name);
  };

  const handleCreateFolder = () => {
    if (!newFolderInput?.trim()) {
      setNewFolderInput(null);
      return;
    }
    const folder = newFolderInput.trim();
    if (!customFolders.includes(folder)) {
      setCustomFolders((prev) => [...prev, folder]);
      toast.success(`Created folder: ${folder}/`);
    }
    setNewFolderInput(null);
  };

  const handleLoadSample = () => {
    loadFromFile(JSON.stringify(SAMPLE_ROBOTICS_PROJECT));
    toast.success("Loaded 12-Module Autonomous Robotics Cloud Hub across 5 folders with 3D inter-layer connections!");
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        loadFromFile(content);
        toast.success(`Imported project: ${file.name}`);
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const getFileIcon = (name: string) => {
    if (name.endsWith(".py")) return <FileText className="w-3.5 h-3.5 text-yellow-400 shrink-0" />;
    if (name.endsWith(".json")) return <FileCode2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />;
    return <FileCode2 className="w-3.5 h-3.5 text-sky-400 shrink-0" />;
  };

  return (
    <div className="flex flex-col h-full bg-zinc-950 text-zinc-300 text-xs select-none">
      {/* Hidden File Input for Project Imports */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        onChange={handleFileImport}
        className="hidden"
      />

      {/* Visual Studio Solution Header */}
      <div className="p-3 border-b border-zinc-900 flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-[11px] text-zinc-200">
            <Layers className="w-3.5 h-3.5 text-purple-400" />
            Solution Explorer
          </div>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLoadSample}
              className="h-6 w-6 p-0 text-amber-400 hover:text-amber-200 hover:bg-amber-950/40"
              title="Load 12-Module Sample Project (Robotics Hub)"
            >
              <Sparkles className="w-3.5 h-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              className="h-6 w-6 p-0 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800"
              title="Import Project / Folder (.json manifest)"
            >
              <Upload className="w-3.5 h-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={saveToFile}
              className="h-6 w-6 p-0 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800"
              title="Export Project (.logiboard.json)"
            >
              <Download className="w-3.5 h-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleCreateFile("")}
              className="h-6 w-6 p-0 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800"
              title="New Component File"
            >
              <FilePlus className="w-3.5 h-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setNewFolderInput("services")}
              className="h-6 w-6 p-0 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800"
              title="New Folder"
            >
              <FolderPlus className="w-3.5 h-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsLayersViewOpen(true)}
              className="h-6 w-6 p-0 text-purple-400 hover:text-purple-200 hover:bg-purple-950/40"
              title="View 3D Dimension Stack Deck"
            >
              <Layers className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>

        {/* Filter / Search Input */}
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-zinc-500" />
          <Input
            type="text"
            placeholder="Filter files & folders..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-7 pl-7 text-[11px] bg-zinc-900/50 border-zinc-800 text-zinc-200 placeholder:text-zinc-600 focus-visible:ring-1 focus-visible:ring-zinc-700"
          />
        </div>
      </div>

      {/* New Folder Inline Form */}
      {newFolderInput !== null && (
        <div className="p-2 border-b border-zinc-800/80 bg-zinc-900/40 flex items-center gap-1.5">
          <Folder className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <Input
            type="text"
            autoFocus
            value={newFolderInput}
            onChange={(e) => setNewFolderInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleCreateFolder();
              if (e.key === "Escape") setNewFolderInput(null);
            }}
            placeholder="Folder name (e.g. services)"
            className="h-6 text-[11px] bg-zinc-950 border-zinc-700 py-0 px-1.5"
          />
          <button onClick={handleCreateFolder} className="p-1 hover:text-emerald-400 text-zinc-400" title="Create folder">
            <Check className="w-3 h-3" />
          </button>
          <button onClick={() => setNewFolderInput(null)} className="p-1 hover:text-red-400 text-zinc-400" title="Cancel">
            <X className="w-3 h-3" />
          </button>
        </div>
      )}

      {/* Solution Tree Body */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1 font-mono text-[11px] scrollbar-thin">
        {/* Solution Root Item */}
        <div className="flex items-center justify-between px-1.5 py-1 text-zinc-400 font-sans font-semibold text-[10px] uppercase tracking-wider">
          <div className="flex items-center gap-1.5">
            <FolderOpen className="w-3.5 h-3.5 text-purple-400" />
            <span>Project ({layers.length} Files)</span>
          </div>
          <button
            onClick={handleLoadSample}
            className="text-[9px] text-amber-400 hover:text-amber-300 font-medium lowercase hover:underline"
            title="Load 12-Module Robotics Project"
          >
            load sample
          </button>
        </div>

        {/* Folders */}
        {allFolders.map((folder) => {
          const folderLayers = folderMap[folder] || [];
          const isCollapsed = search === "" && !!collapsedFolders[folder];

          return (
            <div key={folder} className="space-y-0.5 pl-2">
              <div
                onClick={() => toggleFolder(folder)}
                className="group flex items-center justify-between px-1.5 py-1 rounded hover:bg-zinc-900/60 cursor-pointer text-zinc-300 transition"
              >
                <div className="flex items-center gap-1.5 truncate">
                  {isCollapsed ? <ChevronRight className="w-3 h-3 text-zinc-500" /> : <ChevronDown className="w-3 h-3 text-zinc-500" />}
                  {isCollapsed ? <Folder className="w-3.5 h-3.5 text-amber-400 shrink-0" /> : <FolderOpen className="w-3.5 h-3.5 text-amber-300 shrink-0" />}
                  <span className="font-semibold text-zinc-200 truncate">{folder}/</span>
                  <span className="text-[10px] text-zinc-600">({folderLayers.length})</span>
                </div>

                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCreateFile(folder);
                    }}
                    className="p-0.5 rounded hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200"
                    title={`Add component file to ${folder}/`}
                  >
                    <FilePlus className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {/* Folder Children */}
              {!isCollapsed && (
                <div className="pl-4 space-y-0.5 border-l border-zinc-800/50 ml-2">
                  {folderLayers.map((layer) => renderFileItem(layer))}
                  {folderLayers.length === 0 && (
                    <div className="text-[10px] text-zinc-600 italic py-1 pl-2">
                      Empty folder
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {/* Root Level Files */}
        <div className="space-y-0.5 pl-2">
          {rootLayers.map((layer) => renderFileItem(layer))}
        </div>
      </div>
    </div>
  );

  function renderFileItem(layer: typeof layers[0]) {
    const isActive = layer.id === activeLayerId;
    const stats = layerStats[layer.id] || { exports: 0, imports: 0, nodes: 0 };
    const isEditing = editingId === layer.id;

    return (
      <div
        key={layer.id}
        onClick={() => selectLayer(layer.id)}
        className={`group relative flex items-center justify-between px-2 py-1.5 rounded-md cursor-pointer transition-all duration-150 ${
          isActive
            ? "bg-purple-950/40 border border-purple-800/60 text-zinc-100 shadow-[0_0_10px_rgba(168,85,247,0.15)]"
            : "hover:bg-zinc-900/70 text-zinc-400 hover:text-zinc-200 border border-transparent"
        }`}
      >
        {isEditing ? (
          <form
            onSubmit={(e) => handleSaveRename(layer.id, e)}
            className="flex items-center gap-1 w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <Input
              type="text"
              autoFocus
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              onBlur={() => handleSaveRename(layer.id)}
              className="h-6 text-[11px] bg-zinc-950 border-purple-500 py-0 px-1 font-mono text-zinc-100"
            />
          </form>
        ) : (
          <>
            <div className="flex items-center gap-2 min-w-0 pr-2">
              {getFileIcon(layer.name)}
              <span className={`truncate ${isActive ? "font-bold text-purple-200" : ""}`}>
                {layer.name}
              </span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {/* Telemetry Chips */}
              <div className="flex items-center gap-1 text-[9px]">
                {stats.exports > 0 && (
                  <span
                    className="flex items-center text-cyan-400 bg-cyan-950/60 border border-cyan-800/50 px-1 rounded"
                    title={`${stats.exports} export portal(s) broadcast from this layer`}
                  >
                    <ArrowUpRight className="w-2.5 h-2.5 mr-0.5" />
                    {stats.exports}
                  </span>
                )}
                {stats.imports > 0 && (
                  <span
                    className="flex items-center text-purple-400 bg-purple-950/60 border border-purple-800/50 px-1 rounded"
                    title={`${stats.imports} import portal(s) connected to this layer`}
                  >
                    <ArrowDownLeft className="w-2.5 h-2.5 mr-0.5" />
                    {stats.imports}
                  </span>
                )}
                <span className="text-[9px] text-zinc-600 group-hover:text-zinc-500">
                  {stats.nodes}n
                </span>
              </div>

              {/* Action Buttons */}
              <div className="hidden group-hover:flex items-center gap-0.5 bg-zinc-900/90 rounded px-1">
                <button
                  onClick={(e) => handleStartRename(layer.id, layer.name, e)}
                  className="p-1 hover:text-zinc-100 text-zinc-500"
                  title="Rename component file"
                >
                  <Edit2 className="w-2.5 h-2.5" />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    duplicateLayer(layer.id);
                  }}
                  className="p-1 hover:text-cyan-300 text-zinc-500"
                  title="Duplicate component file (Clone 3D Layer)"
                >
                  <Copy className="w-2.5 h-2.5" />
                </button>
                {allFolders.length > 0 && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      const cur = layer.folder || "";
                      const next = allFolders.find((f) => f !== cur) || "";
                      setLayerFolder(layer.id, next);
                      toast.success(next ? `Moved to ${next}/` : "Moved to root");
                    }}
                    className="p-1 hover:text-amber-300 text-zinc-500"
                    title={layer.folder ? `Move to root` : `Move to folder`}
                  >
                    <FolderInput className="w-2.5 h-2.5" />
                  </button>
                )}
                {layers.length > 1 && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteLayer(layer.id);
                    }}
                    className="p-1 hover:text-red-400 text-zinc-500"
                    title="Delete component file (Remove 3D Layer)"
                  >
                    <Trash2 className="w-2.5 h-2.5" />
                  </button>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    );
  }
}
