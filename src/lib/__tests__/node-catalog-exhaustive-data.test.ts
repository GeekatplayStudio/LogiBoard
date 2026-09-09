import { describe, it, expect } from "vitest";
import { computeNodeOutputs, handleTriggerOperation } from "../execution-helpers";

describe("Inputs Category - Exhaustive Unit Tests", () => {
  it("constNum: outputs configured numeric value with defaults and fallbacks", () => {
    expect(computeNodeOutputs("constNum", {}, { value: 42 }).value).toBe(42);
    expect(computeNodeOutputs("constNum", {}, { value: -17.5 }).value).toBe(-17.5);
    expect(computeNodeOutputs("constNum", {}, {}).value).toBe(0);
  });

  it("constBool: outputs configured boolean value", () => {
    expect(computeNodeOutputs("constBool", {}, { value: true }).value).toBe(true);
    expect(computeNodeOutputs("constBool", {}, { value: false }).value).toBe(false);
    expect(computeNodeOutputs("constBool", {}, {}).value).toBe(true);
  });

  it("constString: outputs configured string value", () => {
    expect(computeNodeOutputs("constString", {}, { value: "LogiBoard Rocks" }).value).toBe("LogiBoard Rocks");
    expect(computeNodeOutputs("constString", {}, {}).value).toBe("");
  });

  it("sliderInput: clamps value within min and max", () => {
    expect(computeNodeOutputs("sliderInput", {}, { value: 50, min: 0, max: 100 }).value).toBe(50);
    expect(computeNodeOutputs("sliderInput", {}, { value: 150, min: 0, max: 100 }).value).toBe(100);
    expect(computeNodeOutputs("sliderInput", {}, { value: -20, min: 0, max: 100 }).value).toBe(0);
    // Inverted bounds min > max resilience
    expect(computeNodeOutputs("sliderInput", {}, { value: 40, min: 100, max: 0 }).value).toBe(40);
  });

  it("textAreaInput: outputs multiline text string", () => {
    const text = "Line 1\nLine 2\nLine 3";
    expect(computeNodeOutputs("textAreaInput", {}, { value: text }).value).toBe(text);
    expect(computeNodeOutputs("textAreaInput", {}, {}).value).toBe("");
  });

  it("currentTimeNode: outputs valid epoch number and formatted time string", () => {
    const res = computeNodeOutputs("currentTimeNode", {}, {});
    expect(res.epoch).toBeGreaterThan(1700000000000);
    expect(typeof res.formatted).toBe("string");
    expect(res.formatted.length).toBeGreaterThan(0);
  });
});

describe("Logic Category - Exhaustive Unit Tests", () => {
  it("andGate: computes full 4-state truth table + bypass", () => {
    expect(computeNodeOutputs("andGate", { a: false, b: false }).out).toBe(false);
    expect(computeNodeOutputs("andGate", { a: true, b: false }).out).toBe(false);
    expect(computeNodeOutputs("andGate", { a: false, b: true }).out).toBe(false);
    expect(computeNodeOutputs("andGate", { a: true, b: true }).out).toBe(true);
    // Enabled bypass
    expect(computeNodeOutputs("andGate", { a: true, b: false, enabled: false }).out).toBe(true);
    expect(computeNodeOutputs("andGate", { a: false, b: true, enabled: false }).out).toBe(false);
  });

  it("orGate: computes full 4-state truth table + bypass", () => {
    expect(computeNodeOutputs("orGate", { a: false, b: false }).out).toBe(false);
    expect(computeNodeOutputs("orGate", { a: true, b: false }).out).toBe(true);
    expect(computeNodeOutputs("orGate", { a: false, b: true }).out).toBe(true);
    expect(computeNodeOutputs("orGate", { a: true, b: true }).out).toBe(true);
    // Bypass
    expect(computeNodeOutputs("orGate", { a: false, b: true, enabled: false }).out).toBe(false);
  });

  it("notGate: inverts boolean + bypass", () => {
    expect(computeNodeOutputs("notGate", { a: true }).out).toBe(false);
    expect(computeNodeOutputs("notGate", { a: false }).out).toBe(true);
    // Bypass
    expect(computeNodeOutputs("notGate", { a: true, enabled: false }).out).toBe(true);
  });

  it("xorGate: computes XOR truth table + bypass", () => {
    expect(computeNodeOutputs("xorGate", { a: false, b: false }).out).toBe(false);
    expect(computeNodeOutputs("xorGate", { a: true, b: false }).out).toBe(true);
    expect(computeNodeOutputs("xorGate", { a: false, b: true }).out).toBe(true);
    expect(computeNodeOutputs("xorGate", { a: true, b: true }).out).toBe(false);
    expect(computeNodeOutputs("xorGate", { a: false, b: true, enabled: false }).out).toBe(false);
  });

  it("norGate: computes NOR truth table + bypass", () => {
    expect(computeNodeOutputs("norGate", { a: false, b: false }).out).toBe(true);
    expect(computeNodeOutputs("norGate", { a: true, b: false }).out).toBe(false);
    expect(computeNodeOutputs("norGate", { a: false, b: true }).out).toBe(false);
    expect(computeNodeOutputs("norGate", { a: true, b: true }).out).toBe(false);
    expect(computeNodeOutputs("norGate", { a: false, b: false, enabled: false }).out).toBe(false);
  });

  it("nandGate: computes NAND truth table + bypass", () => {
    expect(computeNodeOutputs("nandGate", { a: false, b: false }).out).toBe(true);
    expect(computeNodeOutputs("nandGate", { a: true, b: false }).out).toBe(true);
    expect(computeNodeOutputs("nandGate", { a: false, b: true }).out).toBe(true);
    expect(computeNodeOutputs("nandGate", { a: true, b: true }).out).toBe(false);
    expect(computeNodeOutputs("nandGate", { a: true, b: true, enabled: false }).out).toBe(true);
  });

  it("xnorGate: computes XNOR truth table + bypass", () => {
    expect(computeNodeOutputs("xnorGate", { a: false, b: false }).out).toBe(true);
    expect(computeNodeOutputs("xnorGate", { a: true, b: false }).out).toBe(false);
    expect(computeNodeOutputs("xnorGate", { a: false, b: true }).out).toBe(false);
    expect(computeNodeOutputs("xnorGate", { a: true, b: true }).out).toBe(true);
    expect(computeNodeOutputs("xnorGate", { a: true, b: false, enabled: false }).out).toBe(true);
  });

  it("toggleNode: passive reflects config state; triggers toggle or reset", async () => {
    expect(computeNodeOutputs("toggleNode", {}, { state: true }).state).toBe(true);
    expect(computeNodeOutputs("toggleNode", {}, { state: false }).state).toBe(false);

    let res = await handleTriggerOperation("toggleNode", {}, { state: false }, "inTrigger");
    expect(res.updatedConfig?.state).toBe(true);

    res = await handleTriggerOperation("toggleNode", {}, { state: true }, "inTrigger");
    expect(res.updatedConfig?.state).toBe(false);

    res = await handleTriggerOperation("toggleNode", {}, { state: true }, "resetTrigger");
    expect(res.updatedConfig?.state).toBe(false);
  });

  it("latchNode: passive reflects config state; triggers set or reset", async () => {
    expect(computeNodeOutputs("latchNode", {}, { state: true }).state).toBe(true);

    let res = await handleTriggerOperation("latchNode", {}, { state: false }, "setTrigger");
    expect(res.updatedConfig?.state).toBe(true);

    res = await handleTriggerOperation("latchNode", {}, { state: true }, "resetTrigger");
    expect(res.updatedConfig?.state).toBe(false);
  });
});

describe("Math & Compare Category - Exhaustive Unit Tests", () => {
  it("randomNode: generates numbers bounded by min and max", () => {
    for (let i = 0; i < 20; i++) {
      const out = computeNodeOutputs("randomNode", { min: 10, max: 20 });
      expect(out.value).toBeGreaterThanOrEqual(10);
      expect(out.value).toBeLessThanOrEqual(20);
    }
  });

  it("mathNode: computes algebraic expressions with dynamic variables & bypass", () => {
    expect(computeNodeOutputs("mathNode", { a: 10, b: 20 }, { expression: "a + b" }).out).toBe(30);
    expect(computeNodeOutputs("mathNode", { A: 10, B: 20 }, { expression: "A * B - 5" }).out).toBe(195);
    // Bypass
    expect(computeNodeOutputs("mathNode", { a: 99, b: 20, enabled: false }, { expression: "a + b" }).out).toBe(99);
  });

  it("mathFunctionNode: computes all math operators correctly", () => {
    expect(computeNodeOutputs("mathFunctionNode", { a: -12 }, { op: "abs" }).out).toBe(12);
    expect(computeNodeOutputs("mathFunctionNode", { a: 4.6 }, { op: "round" }).out).toBe(5);
    expect(computeNodeOutputs("mathFunctionNode", { a: 4.9 }, { op: "floor" }).out).toBe(4);
    expect(computeNodeOutputs("mathFunctionNode", { a: 4.1 }, { op: "ceil" }).out).toBe(5);
    expect(computeNodeOutputs("mathFunctionNode", { a: 25 }, { op: "sqrt" }).out).toBe(5);
    expect(computeNodeOutputs("mathFunctionNode", { a: 3, b: 3 }, { op: "pow" }).out).toBe(27);
    expect(computeNodeOutputs("mathFunctionNode", { a: 8, b: 12 }, { op: "min" }).out).toBe(8);
    expect(computeNodeOutputs("mathFunctionNode", { a: 8, b: 12 }, { op: "max" }).out).toBe(12);
    expect(computeNodeOutputs("mathFunctionNode", { a: 17, b: 5 }, { op: "mod" }).out).toBe(2);
    expect(computeNodeOutputs("mathFunctionNode", { a: 17, b: 0 }, { op: "mod" }).out).toBe(0);
    // Bypass
    expect(computeNodeOutputs("mathFunctionNode", { a: 42, enabled: false }, { op: "sqrt" }).out).toBe(42);
  });

  it("compareNode: evaluates comparisons and respects bypass", () => {
    expect(computeNodeOutputs("compareNode", { a: 5, b: 5 }, { op: "==" }).out).toBe(true);
    expect(computeNodeOutputs("compareNode", { a: 5, b: 6 }, { op: "==" }).out).toBe(false);
    expect(computeNodeOutputs("compareNode", { a: 5, b: 6 }, { op: "!=" }).out).toBe(true);
    expect(computeNodeOutputs("compareNode", { a: 10, b: 5 }, { op: ">" }).out).toBe(true);
    expect(computeNodeOutputs("compareNode", { a: 5, b: 5 }, { op: ">=" }).out).toBe(true);
    expect(computeNodeOutputs("compareNode", { a: 3, b: 7 }, { op: "<" }).out).toBe(true);
    expect(computeNodeOutputs("compareNode", { a: 7, b: 7 }, { op: "<=" }).out).toBe(true);
    // Bypass
    expect(computeNodeOutputs("compareNode", { a: 100, b: 5, enabled: false }, { op: "<" }).out).toBe(100);
  });

  it("expressionNode: executes safe math & logic expressions", () => {
    expect(computeNodeOutputs("expressionNode", { x: 5, y: 10 }, { expression: "x * 2 + y" }).out).toBe(20);
    expect(computeNodeOutputs("expressionNode", { x: 5, y: 10, enabled: false }, { expression: "x * 2 + y" }).out).toBe(5);
  });

  it("clampNode: restricts value to range", () => {
    expect(computeNodeOutputs("clampNode", { value: 15, min: 0, max: 10 }).out).toBe(10);
    expect(computeNodeOutputs("clampNode", { value: -5, min: 0, max: 10 }).out).toBe(0);
    expect(computeNodeOutputs("clampNode", { value: 7, min: 0, max: 10 }).out).toBe(7);
    // Inverted min/max
    expect(computeNodeOutputs("clampNode", { value: 15, min: 10, max: 0 }).out).toBe(10);
  });

  it("mapRangeNode: maps ranges linearly and guards zero-span", () => {
    expect(computeNodeOutputs("mapRangeNode", { value: 50, inMin: 0, inMax: 100, outMin: 0, outMax: 1 }).out).toBe(0.5);
    expect(computeNodeOutputs("mapRangeNode", { value: 10, inMin: 0, inMax: 0, outMin: 5, outMax: 20 }).out).toBe(5);
  });

  it("lerpNode: interpolates values between A and B by T", () => {
    expect(computeNodeOutputs("lerpNode", { a: 10, b: 20, t: 0 }).out).toBe(10);
    expect(computeNodeOutputs("lerpNode", { a: 10, b: 20, t: 0.5 }).out).toBe(15);
    expect(computeNodeOutputs("lerpNode", { a: 10, b: 20, t: 1 }).out).toBe(20);
  });

  it("betweenNode: tests whether value falls inside min..max", () => {
    expect(computeNodeOutputs("betweenNode", { value: 5, min: 0, max: 10 }, { inclusive: true }).out).toBe(true);
    expect(computeNodeOutputs("betweenNode", { value: 10, min: 0, max: 10 }, { inclusive: true }).out).toBe(true);
    expect(computeNodeOutputs("betweenNode", { value: 10, min: 0, max: 10 }, { inclusive: false }).out).toBe(false);
    expect(computeNodeOutputs("betweenNode", { value: 15, min: 0, max: 10 }, { inclusive: true }).out).toBe(false);
  });

  it("roundToNode: rounds numbers to specified decimals", () => {
    expect(computeNodeOutputs("roundToNode", { value: 3.14159 }, { decimals: 2 }).out).toBe(3.14);
    expect(computeNodeOutputs("roundToNode", { value: 3.14159 }, { decimals: 4 }).out).toBe(3.1416);
    expect(computeNodeOutputs("roundToNode", { value: 3.5 }, { decimals: 0 }).out).toBe(4);
  });
});

describe("Data & Text Category - Exhaustive Unit Tests", () => {
  it("filterNode: filters text based on include/exclude and case sensitivity", () => {
    expect(computeNodeOutputs("filterNode", { value: "Apple Pie", search: "apple" }, { mode: "include", caseSensitive: false }).match).toBe(true);
    expect(computeNodeOutputs("filterNode", { value: "Apple Pie", search: "apple" }, { mode: "include", caseSensitive: true }).match).toBe(false);
    expect(computeNodeOutputs("filterNode", { value: "Apple Pie", search: "Banana" }, { mode: "exclude" }).match).toBe(true);
  });

  it("stringOpNode: applies transformations", () => {
    expect(computeNodeOutputs("stringOpNode", { text: "hello" }, { op: "uppercase" }).out).toBe("HELLO");
    expect(computeNodeOutputs("stringOpNode", { text: "WORLD" }, { op: "lowercase" }).out).toBe("world");
    expect(computeNodeOutputs("stringOpNode", { text: "  abc  " }, { op: "trim" }).out).toBe("abc");
    expect(computeNodeOutputs("stringOpNode", { text: "abcdef" }, { op: "length" }).out).toBe(6);
    expect(computeNodeOutputs("stringOpNode", { text: "racecar" }, { op: "reverse" }).out).toBe("racecar");
  });

  it("replaceTextNode: replaces occurrences", () => {
    expect(computeNodeOutputs("replaceTextNode", { text: "foo bar foo", find: "foo", replace: "baz" }).out).toBe("baz bar baz");
    expect(computeNodeOutputs("replaceTextNode", { text: "hello", find: "", replace: "x" }).out).toBe("hello");
  });

  it("splitTextNode: splits on delimiter, whitespace, or lines", () => {
    expect(computeNodeOutputs("splitTextNode", { text: "a,b,c", delimiter: "," }, { mode: "delimiter" }).list).toEqual(["a", "b", "c"]);
    expect(computeNodeOutputs("splitTextNode", { text: "one   two  three" }, { mode: "whitespace" }).list).toEqual(["one", "two", "three"]);
    expect(computeNodeOutputs("splitTextNode", { text: "line1\nline2\r\nline3" }, { mode: "lines" }).list).toEqual(["line1", "line2", "line3"]);
  });

  it("joinTextNode: joins list with delimiter", () => {
    expect(computeNodeOutputs("joinTextNode", { list: ["alpha", "beta", "gamma"], delimiter: " -> " }).out).toBe("alpha -> beta -> gamma");
  });

  it("substringNode: extracts substring with positive and negative start", () => {
    expect(computeNodeOutputs("substringNode", { text: "LogiBoard", start: 0, length: 4 }).out).toBe("Logi");
    expect(computeNodeOutputs("substringNode", { text: "LogiBoard", start: -5, length: 5 }).out).toBe("Board");
  });

  it("templateNode: substitutes placeholders", () => {
    expect(computeNodeOutputs("templateNode", { a: "Alice", b: "Bob" }, { template: "Hello {a} and {B}!" }).out).toBe("Hello Alice and Bob!");
  });

  it("jsonParseNode: parses valid JSON and handles invalid gracefully", () => {
    const parsed = computeNodeOutputs("jsonParseNode", { text: '{"key": 123}' });
    expect(parsed.valid).toBe(true);
    expect(parsed.out).toEqual({ key: 123 });

    const invalid = computeNodeOutputs("jsonParseNode", { text: "{invalid json" });
    expect(invalid.valid).toBe(false);
    expect(invalid.out).toBeNull();
  });

  it("jsonStringifyNode: stringifies data with pretty formatting option", () => {
    expect(computeNodeOutputs("jsonStringifyNode", { value: { a: 1 } }, { pretty: false }).out).toBe('{"a":1}');
    expect(computeNodeOutputs("jsonStringifyNode", { value: { a: 1 } }, { pretty: true }).out).toBe('{\n  "a": 1\n}');
  });

  it("toNumberNode, toStringNode, toBooleanNode: converts types safely", () => {
    expect(computeNodeOutputs("toNumberNode", { value: "45.6" }).out).toBe(45.6);
    expect(computeNodeOutputs("toNumberNode", { value: "invalid" }).out).toBe(0);

    expect(computeNodeOutputs("toStringNode", { value: 1234 }).out).toBe("1234");
    expect(computeNodeOutputs("toStringNode", { value: [1, 2] }).out).toBe("[1,2]");

    expect(computeNodeOutputs("toBooleanNode", { value: "true" }).out).toBe(true);
    expect(computeNodeOutputs("toBooleanNode", { value: "1" }).out).toBe(true);
    expect(computeNodeOutputs("toBooleanNode", { value: "yes" }).out).toBe(true);
    expect(computeNodeOutputs("toBooleanNode", { value: "false" }).out).toBe(false);
    expect(computeNodeOutputs("toBooleanNode", { value: "0" }).out).toBe(false);
    expect(computeNodeOutputs("toBooleanNode", { value: "" }).out).toBe(false);
  });

  it("regexMatchNode: performs regular expression testing", () => {
    const res = computeNodeOutputs("regexMatchNode", { text: "Port: 8080", pattern: "\\d+" });
    expect(res.matched).toBe(true);
    expect(res.match).toBe("8080");

    const noMatch = computeNodeOutputs("regexMatchNode", { text: "No digits", pattern: "\\d+" });
    expect(noMatch.matched).toBe(false);
    expect(noMatch.match).toBe("");
  });
});
