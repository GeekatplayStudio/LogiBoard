import { describe, it, expect } from "vitest";
import { SAMPLE_ROBOTICS_PROJECT } from "@/lib/sample-projects/autonomous-robotics-project";
import { useNodeEditorStore } from "../use-node-editor-store";

describe("12-Module Sample Project & Manifest Layout Helper", () => {
  it("defines 12 distinct component files across 5 folders", () => {
    expect(SAMPLE_ROBOTICS_PROJECT.layers.length).toBe(12);

    const folders = new Set(
      SAMPLE_ROBOTICS_PROJECT.layers.map((l) => l.folder).filter(Boolean)
    );
    expect(folders).toEqual(
      new Set(["auth", "sensors", "analytics", "ai", "actuators", "dashboard"])
    );
  });

  it("contains interconnected export and import portals across 3D dimensions", () => {
    const exports: string[] = [];
    const imports: string[] = [];

    SAMPLE_ROBOTICS_PROJECT.layers.forEach((l) => {
      l.nodes.forEach((n) => {
        if (n.type === "layerOutputNode") {
          exports.push(n.data.config?.channelName);
        }
        if (n.type === "layerInputNode") {
          imports.push(n.data.config?.sourceChannel);
        }
      });
    });

    expect(exports.length).toBeGreaterThanOrEqual(10);
    expect(imports.length).toBeGreaterThanOrEqual(9);
    expect(exports).toContain("userToken");
    expect(exports).toContain("batteryLevel");
    expect(exports).toContain("tempCelsius");
    expect(exports).toContain("cleanTemp");
    expect(exports).toContain("loadIndex");
    expect(exports).toContain("overheatAlert");
    expect(exports).toContain("aiPrompt");
    expect(exports).toContain("aiSpeedLimit");
    expect(exports).toContain("motorPWM");
    expect(exports).toContain("finalPWM");
  });

  it("loads cleanly into the Zustand NodeEditor store", () => {
    const store = useNodeEditorStore.getState();
    store.loadFromFile(JSON.stringify(SAMPLE_ROBOTICS_PROJECT));

    const state = useNodeEditorStore.getState();
    expect(state.layers.length).toBe(12);
    expect(state.activeLayerId).toBe("layer_auth_service");
    expect(state.nodes.length).toBeGreaterThan(0);
  });
});
