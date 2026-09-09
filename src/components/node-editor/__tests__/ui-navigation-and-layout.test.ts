import { describe, it, expect, beforeEach } from "vitest";
import { useNodeEditorStore } from "../use-node-editor-store";
import { NODE_DEFINITIONS } from "@/types/nodes";
import { getCategoryStyles } from "@/lib/node-styles";
import { getNodeIcon } from "@/lib/node-icons";

describe("UI Navigation, Layout & Store Integrity", () => {
  beforeEach(() => {
    useNodeEditorStore.setState({
      nodes: [],
      edges: [],
      layers: [{ id: "default", name: "Dimension Alpha", nodes: [], edges: [] }],
      activeLayerId: "default",
      isLayersViewOpen: false,
      isRunning: false,
      isPaused: false,
      stepDelayMs: 100,
      runLoops: 500,
      breakpoints: {},
      testPanel: null,
    });
  });

  describe("1. Layer Navigation & Multi-Dimensional Stacking", () => {
    it("adds, selects, renames, duplicates, and manages multi-layer dimensions", () => {
      const store = useNodeEditorStore.getState();

      // Add secondary dimension
      store.addLayer();

      const state1 = useNodeEditorStore.getState();
      expect(state1.layers.length).toBe(2);
      expect(state1.layers[1].name).toBe("Dimension B");

      // Switch active layer
      const betaId = state1.layers[1].id;
      store.selectLayer(betaId);
      expect(useNodeEditorStore.getState().activeLayerId).toBe(betaId);

      // Rename layer
      store.renameLayer(betaId, "Processing Layer");
      expect(useNodeEditorStore.getState().layers.find((l) => l.id === betaId)?.name).toBe("Processing Layer");

      // Duplicate layer
      store.duplicateLayer(betaId);
      const state2 = useNodeEditorStore.getState();
      expect(state2.layers.length).toBe(3);

      // Delete layer
      store.deleteLayer(betaId);
      const state3 = useNodeEditorStore.getState();
      expect(state3.layers.length).toBe(2);
      expect(state3.layers.find((l) => l.id === betaId)).toBeUndefined();
    });

    it("opens and closes the 3D Layer Stack View modal state cleanly", () => {
      const store = useNodeEditorStore.getState();
      expect(store.isLayersViewOpen).toBe(false);

      store.setIsLayersViewOpen(true);
      expect(useNodeEditorStore.getState().isLayersViewOpen).toBe(true);

      store.setIsLayersViewOpen(false);
      expect(useNodeEditorStore.getState().isLayersViewOpen).toBe(false);
    });
  });

  describe("2. Node Library Categories & Icon Styling Layout", () => {
    it("ensures every defined node has a valid category style and icon without layout collision", () => {
      const allCategories = [
        "Inputs",
        "Logic",
        "Control Flow",
        "Math & Compare",
        "Data & Text",
        "Lists",
        "Outputs",
        "AI & Scripts",
        "Neural Network",
        "AI Model",
        "Device Lab",
      ];

      for (const cat of allCategories) {
        const style = getCategoryStyles(cat, false);
        expect(style.headerBg).toBeDefined();
        expect(style.border).toBeDefined();
        expect(style.accent).toBeDefined();

        const activeStyle = getCategoryStyles(cat, true);
        expect(activeStyle.border).toBeDefined();
      }

      for (const [type, def] of Object.entries(NODE_DEFINITIONS)) {
        const icon = getNodeIcon(type, def.category);
        expect(icon).toBeDefined();
        expect(def.category).toBeDefined();
        expect(allCategories).toContain(def.category);
      }
    });
  });

  describe("3. Execution Controls & Breakpoint Toggles", () => {
    it("toggles breakpoints and execution loop rates cleanly", () => {
      const store = useNodeEditorStore.getState();

      store.toggleBreakpoint("node_123");
      expect(useNodeEditorStore.getState().breakpoints["node_123"]).toBe(true);

      store.toggleBreakpoint("node_123");
      expect(useNodeEditorStore.getState().breakpoints["node_123"]).toBeUndefined();

      store.setStepDelayMs(250);
      expect(useNodeEditorStore.getState().stepDelayMs).toBe(250);

      store.setRunLoops(1000);
      expect(useNodeEditorStore.getState().runLoops).toBe(1000);
    });

    it("resets execution state and clears canvas cleanly", () => {
      const store = useNodeEditorStore.getState();
      store.addNode("constNum", 100, 100);
      store.addNode("loggerNode", 300, 100);
      expect(useNodeEditorStore.getState().nodes.length).toBe(2);

      store.resetExecutionStates();
      expect(useNodeEditorStore.getState().nodes.every((n) => n.data.executionState === "idle")).toBe(true);

      store.clearBoard();
      expect(useNodeEditorStore.getState().nodes.length).toBe(0);
      expect(useNodeEditorStore.getState().edges.length).toBe(0);
    });
  });

  describe("4. Test Panel Navigation State", () => {
    it("sets, updates, and dismisses the generated test panel", () => {
      const store = useNodeEditorStore.getState();
      expect(store.testPanel).toBeNull();

      store.setTestPanel({
        code: `import { describe, it } from "vitest";`,
        lines: [{ text: `import { describe, it } from "vitest";` }],
        grammar: "typescript",
        target: "typescript",
      });

      expect(useNodeEditorStore.getState().testPanel).not.toBeNull();
      expect(useNodeEditorStore.getState().testPanel?.target).toBe("typescript");

      store.setTestPanel(null);
      expect(useNodeEditorStore.getState().testPanel).toBeNull();
    });
  });
});
