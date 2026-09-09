export interface RecentFile {
  id: string;
  name: string;
  timestamp: number;
  nodeCount: number;
  edgeCount: number;
  layerCount: number;
  payload: string;
}

const STORAGE_KEY = "logitensor_recent_files_v1";
const MAX_RECENTS = 12;
const RECENT_CHANGE_EVENT = "logitensor:recent-files-changed";

export function getRecentFiles(): RecentFile[] {
  if (typeof window === "undefined" || !window.localStorage) {
    return [];
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.slice(0, MAX_RECENTS);
    }
    return [];
  } catch {
    return [];
  }
}

export function addRecentFile(
  name: string,
  payload: string,
  meta?: { nodeCount?: number; edgeCount?: number; layerCount?: number }
): RecentFile {
  if (typeof window === "undefined" || !window.localStorage) {
    return {
      id: `recent_${Date.now()}`,
      name,
      timestamp: Date.now(),
      nodeCount: meta?.nodeCount ?? 0,
      edgeCount: meta?.edgeCount ?? 0,
      layerCount: meta?.layerCount ?? 1,
      payload,
    };
  }

  try {
    let nodeCount = meta?.nodeCount;
    let edgeCount = meta?.edgeCount;
    let layerCount = meta?.layerCount;

    if (nodeCount === undefined || edgeCount === undefined || layerCount === undefined) {
      try {
        const parsed = JSON.parse(payload);
        if (parsed.layers && Array.isArray(parsed.layers)) {
          layerCount = parsed.layers.length;
          nodeCount = parsed.layers.reduce((acc: number, l: any) => acc + (l.nodes?.length || 0), 0);
          edgeCount = parsed.layers.reduce((acc: number, l: any) => acc + (l.edges?.length || 0), 0);
        } else if (parsed.nodes) {
          layerCount = 1;
          nodeCount = parsed.nodes.length || 0;
          edgeCount = parsed.edges?.length || 0;
        }
      } catch {
        nodeCount = nodeCount ?? 0;
        edgeCount = edgeCount ?? 0;
        layerCount = layerCount ?? 1;
      }
    }

    const recents = getRecentFiles();
    // Remove duplicates if same payload or name
    const cleanName = name.trim() || "Untitled Flow";
    const filtered = recents.filter((r) => r.name !== cleanName && r.payload !== payload);

    const newEntry: RecentFile = {
      id: `recent_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      name: cleanName,
      timestamp: Date.now(),
      nodeCount: nodeCount ?? 0,
      edgeCount: edgeCount ?? 0,
      layerCount: layerCount ?? 1,
      payload,
    };

    const updated = [newEntry, ...filtered].slice(0, MAX_RECENTS);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent(RECENT_CHANGE_EVENT, { detail: updated }));
    return newEntry;
  } catch {
    return {
      id: `recent_${Date.now()}`,
      name,
      timestamp: Date.now(),
      nodeCount: meta?.nodeCount ?? 0,
      edgeCount: meta?.edgeCount ?? 0,
      layerCount: meta?.layerCount ?? 1,
      payload,
    };
  }
}

export function removeRecentFile(id: string): void {
  if (typeof window === "undefined" || !window.localStorage) return;
  try {
    const recents = getRecentFiles().filter((r) => r.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(recents));
    window.dispatchEvent(new CustomEvent(RECENT_CHANGE_EVENT, { detail: recents }));
  } catch {
    // Ignore storage errors
  }
}

export function clearRecentFiles(): void {
  if (typeof window === "undefined" || !window.localStorage) return;
  try {
    localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new CustomEvent(RECENT_CHANGE_EVENT, { detail: [] }));
  } catch {
    // Ignore storage errors
  }
}

export function subscribeToRecentFiles(callback: (recents: RecentFile[]) => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => {
    callback(getRecentFiles());
  };
  window.addEventListener(RECENT_CHANGE_EVENT, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(RECENT_CHANGE_EVENT, handler);
    window.removeEventListener("storage", handler);
  };
}
