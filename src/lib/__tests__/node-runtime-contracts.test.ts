import { describe, expect, it } from "vitest";
import { NODE_DEFINITIONS } from "@/types/nodes";
import { computeNodeOutputs, handleTriggerOperation } from "../execution-helpers";

const remote = new Set(["pythonScript", "ollamaLLM", "ollamaVLM"]);

describe("registered node runtime contracts", () => {
  for (const [type, def] of Object.entries(NODE_DEFINITIONS)) {
    const inputs = Object.fromEntries(def.inputs.filter(p => p.type === "data").map(p => [p.id, p.value]));
    inputs.delayMs = 0;
    it(`${type}: declared data outputs exist and default values match socket types`, () => {
      const output = computeNodeOutputs(type, inputs, { ...def.config });
      if (remote.has(type)) {
        expect(output).toEqual({}); // Supplied by backend active execution, not passive compute.
        return;
      }
      for (const port of def.outputs.filter(p => p.type === "data")) {
        expect(output, `${type}.${port.id}`).toHaveProperty(port.id);
        if (port.dataType !== "any" && output[port.id] !== null) {
          expect(typeof output[port.id], `${type}.${port.id}`).toBe(port.dataType);
        }
      }
      // Text Output retains an internal display value but exposes no data socket.
      const declared = def.outputs.filter(p => p.type === "data").map(p => p.id);
      for (const key of Object.keys(output)) {
        expect(type === "textOutputNode" && key === "value" || declared.includes(key), `${type}.${key} is undeclared`).toBe(true);
      }
    });
    it(`${type}: trigger operation returns only a declared trigger output`, async () => {
      for (const port of def.inputs.filter(p => p.type === "trigger")) {
        const result = await handleTriggerOperation(type, inputs, { ...def.config }, port.id);
        if (result.nextTriggerPort !== null) {
          expect(def.outputs.filter(p => p.type === "trigger").map(p => p.id)).toContain(result.nextTriggerPort);
        }
      }
    });
  }
});

describe("audited boundary regressions", () => {
  it("contract stub returns its mocked response and continues the trigger chain", async () => {
    expect(computeNodeOutputs("contractStubNode", { args: [1] }, { mockOutput: { ok: true } })).toEqual({ response: { ok: true } });
    expect(await handleTriggerOperation("contractStubNode", {}, {}, "inTrigger")).toEqual({ nextTriggerPort: "outTrigger" });
  });
  it.each([[2.5, 3], [-1.5, -1], [-2.5, -2]])("round(%s) matches positive-infinity ties", (a, expected) => {
    expect(computeNodeOutputs("mathFunctionNode", { a }, { op: "round" }).out).toBe(expected);
  });
  it.each([
    ["-5", -5, "==", true], ["-5", "-2", "<", true],
    ["1e2", 99, ">", true], ["z", "a", ">", false],
  ])("comparison numeric coercion: %s %s %s", (a, b, op, expected) => {
    expect(computeNodeOutputs("compareNode", { a, b }, { op }).out).toBe(expected);
  });
  it.each([">", "<"])("comparison %s excludes the equal boundary", op => {
    expect(computeNodeOutputs("compareNode", { a: 5, b: 5 }, { op }).out).toBe(false);
  });
  it("maximum ignores enabled metadata for negative and fractional candidates", () => {
    expect(computeNodeOutputs("maxSelectorNode", { a: -8, b: -3, enabled: true }).out).toBe(-3);
    expect(computeNodeOutputs("maxSelectorNode", { a: 0.2, b: 0.4, enabled: true }).out).toBe(0.4);
    expect(computeNodeOutputs("maxSelectorNode", { a: -8, b: -3, enabled: false }).out).toBe(-8);
  });
  it("XOR compares boolean truth values consistently with other gates", () => {
    expect(computeNodeOutputs("xorGate", { a: 1, b: 2 }).out).toBe(false);
    expect(computeNodeOutputs("xorGate", { a: 0, b: false }).out).toBe(false);
  });
  it.each([null, false, 0, "", { nested: [1, 2] }])("portals preserve %j on their declared data socket", value => {
    expect(computeNodeOutputs("layerOutputNode", { value })).toEqual({ value });
    expect(computeNodeOutputs("layerInputNode", {}, { lastImportedValue: value, value: 99 })).toEqual({ value });
  });
});
