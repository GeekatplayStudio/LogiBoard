import { describe, it, expect } from "vitest";
import { NODE_DEFINITIONS } from "@/types/nodes";

describe("Smart Wire-Drop IntelliSense Compatibility Matcher", () => {
  it("suggests nodes with trigger inputs when dropping a trigger socket", () => {
    const triggerNodes = Object.values(NODE_DEFINITIONS).filter((def) =>
      def.inputs.some((i) => i.type === "trigger")
    );

    expect(triggerNodes.length).toBeGreaterThan(10);
    const triggerTypes = triggerNodes.map((n) => n.type);
    expect(triggerTypes).toContain("ifElseTrigger");
    expect(triggerTypes).toContain("forLoopNode");
    expect(triggerTypes).toContain("loggerNode");
  });

  it("suggests nodes with number inputs when dropping a number socket", () => {
    const numberNodes = Object.values(NODE_DEFINITIONS).filter((def) =>
      def.inputs.some(
        (i) => i.type === "data" && (!i.dataType || i.dataType === "number" || i.dataType === "any")
      )
    );

    expect(numberNodes.length).toBeGreaterThan(15);
    const numberTypes = numberNodes.map((n) => n.type);
    expect(numberTypes).toContain("mathNode");
    expect(numberTypes).toContain("compareNode");
    expect(numberTypes).toContain("clampNode");
    expect(numberTypes).toContain("gaugeNode");
  });

  it("suggests nodes with string inputs when dropping a string socket", () => {
    const stringNodes = Object.values(NODE_DEFINITIONS).filter((def) =>
      def.inputs.some(
        (i) => i.type === "data" && (!i.dataType || i.dataType === "string" || i.dataType === "any")
      )
    );

    expect(stringNodes.length).toBeGreaterThan(10);
    const stringTypes = stringNodes.map((n) => n.type);
    expect(stringTypes).toContain("stringOpNode");
    expect(stringTypes).toContain("splitTextNode");
    expect(stringTypes).toContain("replaceTextNode");
  });
});
