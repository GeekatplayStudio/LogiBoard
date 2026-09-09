import { describe, it, expect, beforeEach } from "vitest";
import {
  getRecentFiles,
  addRecentFile,
  removeRecentFile,
  clearRecentFiles,
  subscribeToRecentFiles,
} from "../recent-files";

function setupMockStorage() {
  const store = new Map<string, string>();
  const mockStorage = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => store.set(key, value),
    removeItem: (key: string) => store.delete(key),
    clear: () => store.clear(),
    key: (index: number) => Array.from(store.keys())[index] ?? null,
    get length() {
      return store.size;
    },
  };

  const listeners = new Map<string, Set<(event: Event) => void>>();
  const mockWindow = {
    localStorage: mockStorage,
    addEventListener: (event: string, cb: (event: Event) => void) => {
      if (!listeners.has(event)) listeners.set(event, new Set());
      listeners.get(event)!.add(cb);
    },
    removeEventListener: (event: string, cb: (event: Event) => void) => {
      listeners.get(event)?.delete(cb);
    },
    dispatchEvent: (event: any) => {
      listeners.get(event.type)?.forEach((cb) => cb(event));
      return true;
    },
  };

  (globalThis as any).window = mockWindow;
  (globalThis as any).localStorage = mockStorage;
  (globalThis as any).CustomEvent = class CustomEvent {
    type: string;
    detail: any;
    constructor(type: string, params?: { detail?: any }) {
      this.type = type;
      this.detail = params?.detail;
    }
  };
}

describe("recent-files manager", () => {
  beforeEach(() => {
    setupMockStorage();
  });

  it("returns empty array when no recent files stored", () => {
    expect(getRecentFiles()).toEqual([]);
  });

  it("adds and retrieves recent files correctly", () => {
    const payload = JSON.stringify({ version: 1, nodes: [{ id: "n1" }], edges: [] });
    const added = addRecentFile("Thermostat Flow", payload, {
      nodeCount: 1,
      edgeCount: 0,
      layerCount: 1,
    });

    expect(added.name).toBe("Thermostat Flow");
    expect(added.nodeCount).toBe(1);

    const recents = getRecentFiles();
    expect(recents.length).toBe(1);
    expect(recents[0].name).toBe("Thermostat Flow");
    expect(recents[0].payload).toBe(payload);
  });

  it("removes duplicates and puts newest on top", () => {
    const payload1 = JSON.stringify({ version: 1, name: "Flow 1" });
    const payload2 = JSON.stringify({ version: 1, name: "Flow 2" });

    addRecentFile("Flow 1", payload1);
    addRecentFile("Flow 2", payload2);

    let recents = getRecentFiles();
    expect(recents.length).toBe(2);
    expect(recents[0].name).toBe("Flow 2");
    expect(recents[1].name).toBe("Flow 1");

    // Re-adding Flow 1 moves it to top
    addRecentFile("Flow 1", payload1);
    recents = getRecentFiles();
    expect(recents.length).toBe(2);
    expect(recents[0].name).toBe("Flow 1");
  });

  it("removes a single recent file by ID", () => {
    const entry = addRecentFile("To Delete", "{}");
    expect(getRecentFiles().length).toBe(1);

    removeRecentFile(entry.id);
    expect(getRecentFiles().length).toBe(0);
  });

  it("clears all recent files", () => {
    addRecentFile("F1", '{"flow": 1}');
    addRecentFile("F2", '{"flow": 2}');
    expect(getRecentFiles().length).toBe(2);

    clearRecentFiles();
    expect(getRecentFiles().length).toBe(0);
  });

  it("notifies subscribers when recents change", () => {
    let notified: any[] = [];
    const unsubscribe = subscribeToRecentFiles((list) => {
      notified = list;
    });

    addRecentFile("Event Test", "{}");
    expect(notified.length).toBe(1);
    expect(notified[0].name).toBe("Event Test");

    unsubscribe();
  });
});
