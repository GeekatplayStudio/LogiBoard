"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import { Search, ChevronUp, ChevronDown, X } from "lucide-react";
import { useReactFlow } from "@xyflow/react";
import { useNodeEditorStore } from "./use-node-editor-store";

export default function CanvasFinder({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const [matchIndex, setMatchIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const nodes = useNodeEditorStore((s) => s.nodes);
  const { setCenter } = useReactFlow();

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => inputRef.current?.focus(), 50);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  const matches = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return nodes.filter((n) => {
      const label = n.data.label.toLowerCase();
      const type = n.data.type.toLowerCase();
      const configStr = JSON.stringify(n.data.config ?? {}).toLowerCase();
      const ports = [...n.data.inputs, ...n.data.outputs].map((p) => p.name.toLowerCase()).join(" ");
      return label.includes(q) || type.includes(q) || configStr.includes(q) || ports.includes(q);
    });
  }, [nodes, query]);

  // Center on current match
  useEffect(() => {
    if (matches.length > 0 && matches[matchIndex]) {
      const targetNode = matches[matchIndex];
      setCenter(targetNode.position.x + 100, targetNode.position.y + 60, {
        duration: 400,
        zoom: 1.1,
      });
    }
  }, [matchIndex, matches, setCenter]);

  const handleNext = () => {
    if (matches.length > 0) {
      setMatchIndex((prev) => (prev + 1) % matches.length);
    }
  };

  const handlePrev = () => {
    if (matches.length > 0) {
      setMatchIndex((prev) => (prev - 1 + matches.length) % matches.length);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (e.shiftKey) handlePrev();
      else handleNext();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="absolute top-3 right-3 z-30 flex items-center gap-1.5 bg-zinc-950/90 border border-zinc-800 rounded-lg p-1.5 shadow-xl backdrop-blur-md animate-in fade-in duration-100">
      <Search className="w-3.5 h-3.5 text-zinc-500 ml-1.5" />
      <input
        ref={inputRef}
        type="text"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setMatchIndex(0);
        }}
        onKeyDown={handleKeyDown}
        placeholder="Find node or value..."
        className="w-44 bg-transparent text-xs text-zinc-100 placeholder:text-zinc-600 focus:outline-none px-1"
      />
      <span className="text-[10px] text-zinc-500 font-mono px-1">
        {matches.length === 0 ? (query ? "0/0" : "") : `${matchIndex + 1}/${matches.length}`}
      </span>
      <button
        onClick={handlePrev}
        disabled={matches.length === 0}
        className="p-1 rounded text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 disabled:opacity-30 cursor-pointer"
        title="Previous Match (Shift+Enter)"
      >
        <ChevronUp className="w-3.5 h-3.5" />
      </button>
      <button
        onClick={handleNext}
        disabled={matches.length === 0}
        className="p-1 rounded text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 disabled:opacity-30 cursor-pointer"
        title="Next Match (Enter)"
      >
        <ChevronDown className="w-3.5 h-3.5" />
      </button>
      <button
        onClick={onClose}
        className="p-1 rounded text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800 ml-0.5 cursor-pointer"
        title="Close (Esc)"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
