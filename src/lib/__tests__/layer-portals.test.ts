import { describe, it, expect } from "vitest";
import { NODE_DEFINITIONS } from "@/types/nodes";
import { EXTRA_COMPUTE } from "../extra-node-compute";
import { generateCode } from "../codegen";
import { GraphNode } from "../codegen/types";

describe("Layer Portals & 3D Cross-Dimension Data Sharing", () => {
  it("registers layerOutputNode and layerInputNode in NODE_DEFINITIONS", async () => {
    expect(NODE_DEFINITIONS.layerOutputNode).toBeDefined();
    expect(NODE_DEFINITIONS.layerOutputNode.category).toBe("Outputs");
    expect(NODE_DEFINITIONS.layerOutputNode.inputs).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: "value" }),
        expect.objectContaining({ id: "inTrigger" }),
      ])
    );
    expect(NODE_DEFINITIONS.layerOutputNode.outputs).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: "value" }),
        expect.objectContaining({ id: "outTrigger" }),
      ])
    );

    expect(NODE_DEFINITIONS.layerInputNode).toBeDefined();
    expect(NODE_DEFINITIONS.layerInputNode.category).toBe("Inputs");
    expect(NODE_DEFINITIONS.layerInputNode.inputs).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: "inTrigger" }),
      ])
    );
    expect(NODE_DEFINITIONS.layerInputNode.outputs).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: "value" }),
        expect.objectContaining({ id: "outTrigger" }),
      ])
    );

    // Verify nodeTypes registration in React Flow registry
    const { nodeTypes } = await import("@/components/node-editor/node-types-registry");
    expect(nodeTypes.layerOutputNode).toBeDefined();
    expect(nodeTypes.layerInputNode).toBeDefined();
  });

  it("evaluates layerOutputNode and layerInputNode pure computations", () => {
    const outCompute = EXTRA_COMPUTE.layerOutputNode;
    expect(outCompute).toBeDefined();
    const outRes = outCompute({ value: 42 }, { channelName: "userScore" });
    expect(outRes).toEqual({ value: 42 });

    const inCompute = EXTRA_COMPUTE.layerInputNode;
    expect(inCompute).toBeDefined();
    const inRes = inCompute({}, { lastImportedValue: 42, sourceChannel: "[Alpha] userScore" });
    expect(inRes).toEqual({ value: 42 });
  });

  it("generates TypeScript and Python code for layer portal nodes", () => {
    const nodes: GraphNode[] = [
      {
        id: "out1",
        type: "layerOutputNode",
        position: { x: 100, y: 100 },
        data: {
          type: "layerOutputNode",
          label: "Export Token",
          inputs: [
            { id: "inTrigger", name: "In", type: "trigger" as const },
            { id: "value", name: "Value", type: "data" as const, value: "jwt_token_123" },
          ],
          outputs: [
            { id: "outTrigger", name: "Out", type: "trigger" as const },
            { id: "value", name: "Value", type: "data" as const },
          ],
          config: { channelName: "userToken" },
        },
      },
      {
        id: "in1",
        type: "layerInputNode",
        position: { x: 300, y: 100 },
        data: {
          type: "layerInputNode",
          label: "Import Token",
          inputs: [{ id: "inTrigger", name: "In", type: "trigger" as const }],
          outputs: [
            { id: "value", name: "Value", type: "data" as const },
            { id: "outTrigger", name: "Trigger", type: "trigger" as const },
          ],
          config: { sourceChannel: "userToken" },
        },
      },
    ];

    const tsResult = generateCode(nodes, [], "typescript");
    expect(tsResult.code).toContain("userToken");

    const pyResult = generateCode(nodes, [], "python");
    expect(pyResult.code).toContain("userToken");
  });
});
