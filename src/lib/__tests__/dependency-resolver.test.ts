import { describe, it, expect } from "vitest";
import { computeNodeOutputs } from "../execution-helpers";
import { NODE_DEFINITIONS } from "@/types/nodes";

describe("Dependency Resolver & Contract Stub Nodes", () => {
  it("defines contractStubNode in node catalog with correct schema", () => {
    const def = NODE_DEFINITIONS["contractStubNode"];
    expect(def).toBeDefined();
    expect(def.type).toBe("contractStubNode");
    expect(def.category).toBe("AI & Scripts");
    expect(def.inputs.some((i) => i.id === "inTrigger")).toBe(true);
    expect(def.outputs.some((o) => o.id === "response")).toBe(true);
  });

  it("evaluates contractStubNode using configured mock output", () => {
    const mockData = { status: 200, users: ["Alice", "Bob"] };
    const out = computeNodeOutputs(
      "contractStubNode",
      { args: { limit: 10 } },
      {
        library: "axios",
        contractName: "axios.get",
        mockOutput: mockData,
      }
    );

    expect(out.response).toEqual(mockData);
  });

  it("provides fallback default response when mockOutput is missing", () => {
    const out = computeNodeOutputs("contractStubNode", {}, {});
    expect(out.response).toEqual({ status: 200, data: "ok" });
  });
});
