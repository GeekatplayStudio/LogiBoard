"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useNodeEditorStore } from "./use-node-editor-store";
import { logEvent } from "@/lib/debug-log";

interface VsStatusResponse {
  status: string;
  lastImport?: {
    file: string;
    filePath: string;
    language: string;
    activeLayerId: string;
    layers: Array<{
      id: string;
      name: string;
      nodes: any[];
      edges: any[];
    }>;
    importSummary: {
      totalImports: number;
      externalDependencies: number;
      internalModules: number;
      contractStubs: number;
    };
  };
  timestamp?: number;
}

export function useVsSync() {
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [lastFile, setLastFile] = useState<string | null>(null);
  const lastTimestampRef = useRef<number>(0);

  useEffect(() => {
    let isMounted = true;

    const checkVsStatus = async () => {
      try {
        const res = await fetch("http://localhost:8000/api/vs-status");
        if (!res.ok) {
          if (isMounted) setIsConnected(false);
          return;
        }
        const data: VsStatusResponse = await res.json();
        if (!isMounted) return;
        setIsConnected(true);

        if (data.timestamp && data.timestamp > lastTimestampRef.current && data.lastImport) {
          lastTimestampRef.current = data.timestamp;
          const imp = data.lastImport;
          setLastFile(imp.file);

          if (imp.layers && imp.layers.length > 0) {
            const activeLayer = imp.layers.find((l) => l.id === imp.activeLayerId) || imp.layers[0];
            useNodeEditorStore.setState({
              layers: imp.layers,
              activeLayerId: activeLayer.id,
              nodes: activeLayer.nodes,
              edges: activeLayer.edges,
            });
          }

          toast.success(
            `Visual Studio: Analyzed ${imp.file} (${imp.importSummary.externalDependencies} external libs, ${imp.importSummary.internalModules} module layers)`,
            { duration: 4000 }
          );

          logEvent(
            "info",
            "ai",
            `[VS Bridge] Imported ${imp.file} (${imp.language}) - ${imp.layers.length} dimension layer(s) generated`
          );
        }
      } catch {
        if (isMounted) setIsConnected(false);
      }
    };

    // Initial check + polling every 2.5 seconds
    checkVsStatus();
    const interval = setInterval(checkVsStatus, 2500);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  return { isConnected, lastFile };
}
