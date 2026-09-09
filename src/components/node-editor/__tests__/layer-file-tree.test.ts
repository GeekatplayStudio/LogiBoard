import { describe, it, expect } from "vitest";
import { useNodeEditorStore } from "../use-node-editor-store";

describe("Visual Studio-Style Solution Explorer & Layer Management", () => {
  it("creates component files with folder attributes", () => {
    const { addLayer } = useNodeEditorStore.getState();
    addLayer("services", "AuthService.ts");

    const layers = useNodeEditorStore.getState().layers;
    const added = layers.find((l) => l.name === "AuthService.ts");
    expect(added).toBeDefined();
    expect(added?.folder).toBe("services");
  });

  it("updates folder placement via setLayerFolder", () => {
    const { addLayer, setLayerFolder } = useNodeEditorStore.getState();
    addLayer("", "TempService.ts");

    const initial = useNodeEditorStore.getState().layers.find((l) => l.name === "TempService.ts")!;
    expect(initial.folder).toBe("");

    setLayerFolder(initial.id, "components/ui");
    const updated = useNodeEditorStore.getState().layers.find((l) => l.id === initial.id)!;
    expect(updated.folder).toBe("components/ui");
  });

  it("preserves folder when duplicating a layer component", () => {
    const { addLayer, duplicateLayer } = useNodeEditorStore.getState();
    addLayer("api", "StreamReader.ts");

    const src = useNodeEditorStore.getState().layers.find((l) => l.name === "StreamReader.ts")!;
    duplicateLayer(src.id);

    const dup = useNodeEditorStore.getState().layers.find((l) => l.name === "StreamReader.ts Copy")!;
    expect(dup).toBeDefined();
    expect(dup.folder).toBe("api");
  });
});
