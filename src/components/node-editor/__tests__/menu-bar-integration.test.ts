import { describe, it, expect, beforeEach } from "vitest";
import { useNodeEditorStore } from "../use-node-editor-store";
import { WORKFLOW_TEMPLATES } from "@/lib/templates";
import { getRecentFiles } from "@/lib/recent-files";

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

describe("Menu Bar Store & Template Integration", () => {
  beforeEach(() => {
    setupMockStorage();
    useNodeEditorStore.setState({
      nodes: [],
      edges: [],
      layers: [{ id: "layer_default", name: "Dimension Alpha", nodes: [], edges: [] }],
      activeLayerId: "layer_default",
      hubs: [{ id: "hub_default", name: "Hub Prime", layers: [], activeLayerId: "layer_default" }],
      activeHubId: "hub_default",
      isRunning: false,
      stepDelayMs: 300,
      runLoops: 1,
    });
  });

  it("provides valid and parseable workflow templates", () => {
    expect(WORKFLOW_TEMPLATES.length).toBeGreaterThanOrEqual(3);

    for (const tmpl of WORKFLOW_TEMPLATES) {
      expect(tmpl.id).toBeTruthy();
      expect(tmpl.name).toBeTruthy();
      expect(tmpl.jsonContent).toBeTruthy();

      const parsed = JSON.parse(tmpl.jsonContent);
      expect(parsed.nodes).toBeDefined();
      expect(Array.isArray(parsed.nodes)).toBe(true);
      expect(parsed.nodes.length).toBe(tmpl.nodeCount);
    }
  });

  it("loads a workflow template into the active editor store", () => {
    const thermostat = WORKFLOW_TEMPLATES.find((t) => t.id === "smart-home-thermostat")!;
    expect(thermostat).toBeDefined();

    useNodeEditorStore.getState().loadFromFile(thermostat.jsonContent, thermostat.name);

    const state = useNodeEditorStore.getState();
    expect(state.nodes.length).toBe(thermostat.nodeCount);
    expect(state.edges.length).toBe(thermostat.edgeCount);

    // Verify it was added to recent files
    const recents = getRecentFiles();
    expect(recents.length).toBe(1);
    expect(recents[0].name).toBe(thermostat.name);
  });

  it("selects and deselects all nodes correctly", () => {
    const thermostat = WORKFLOW_TEMPLATES.find((t) => t.id === "smart-home-thermostat")!;
    useNodeEditorStore.getState().loadFromFile(thermostat.jsonContent);

    // Select all
    useNodeEditorStore.getState().selectAllNodes();
    let nodes = useNodeEditorStore.getState().nodes;
    expect(nodes.every((n) => n.selected === true)).toBe(true);

    // Deselect all
    useNodeEditorStore.getState().deselectAllNodes();
    nodes = useNodeEditorStore.getState().nodes;
    expect(nodes.every((n) => !n.selected)).toBe(true);
  });

  it("serializes current flow accurately with getSerializedFlow", () => {
    const thermostat = WORKFLOW_TEMPLATES.find((t) => t.id === "smart-home-thermostat")!;
    useNodeEditorStore.getState().loadFromFile(thermostat.jsonContent);

    const serialized = useNodeEditorStore.getState().getSerializedFlow();
    expect(serialized).toBeTruthy();

    const parsed = JSON.parse(serialized);
    expect(parsed.version).toBe(2);
    expect(parsed.hubs).toBeDefined();
    expect(parsed.layers).toBeDefined();
    expect(parsed.layers[0].nodes.length).toBe(thermostat.nodeCount);
  });
});
