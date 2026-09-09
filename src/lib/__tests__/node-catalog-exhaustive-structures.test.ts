import { describe, it, expect } from "vitest";
import { computeNodeOutputs, handleTriggerOperation } from "../execution-helpers";

describe("Lists Category - Exhaustive Unit Tests", () => {
  it("listAppendNode: passive reflects config, triggers append or reset", async () => {
    expect(computeNodeOutputs("listAppendNode", {}, { items: [1, 2] })).toEqual({ list: [1, 2], length: 2 });

    let res = await handleTriggerOperation("listAppendNode", { value: 3 }, { items: [1, 2] }, "inTrigger");
    expect(res.updatedConfig?.items).toEqual([1, 2, 3]);

    res = await handleTriggerOperation("listAppendNode", { value: 3 }, { items: [1, 2] }, "resetTrigger");
    expect(res.updatedConfig?.items).toEqual([]);
  });

  it("listLengthNode: returns count of items + bypass", () => {
    expect(computeNodeOutputs("listLengthNode", { list: [10, 20, 30] }).length).toBe(3);
    expect(computeNodeOutputs("listLengthNode", { list: [] }).length).toBe(0);
    expect(computeNodeOutputs("listLengthNode", { list: [10, 20], enabled: false }).length).toEqual([10, 20]);
  });

  it("listGetNode: gets item by index with negative index support", () => {
    expect(computeNodeOutputs("listGetNode", { list: ["a", "b", "c"], index: 1 })).toEqual({ item: "b", found: true });
    expect(computeNodeOutputs("listGetNode", { list: ["a", "b", "c"], index: -1 })).toEqual({ item: "c", found: true });
    expect(computeNodeOutputs("listGetNode", { list: ["a", "b", "c"], index: 5 })).toEqual({ item: null, found: false });
  });

  it("listStatsNode: aggregates sum, avg, min, max, count", () => {
    const list = [2, 4, 6, 8];
    expect(computeNodeOutputs("listStatsNode", { list }, { op: "sum" }).out).toBe(20);
    expect(computeNodeOutputs("listStatsNode", { list }, { op: "avg" }).out).toBe(5);
    expect(computeNodeOutputs("listStatsNode", { list }, { op: "min" }).out).toBe(2);
    expect(computeNodeOutputs("listStatsNode", { list }, { op: "max" }).out).toBe(8);
    expect(computeNodeOutputs("listStatsNode", { list }, { op: "count" }).out).toBe(4);
    // Handles non-numerics gracefully
    expect(computeNodeOutputs("listStatsNode", { list: [2, "invalid", 4] }, { op: "sum" }).out).toBe(6);
  });

  it("listSortNode: sorts numeric and text lists in asc and desc directions", () => {
    expect(computeNodeOutputs("listSortNode", { list: [10, 2, 30] }, { numeric: true, direction: "asc" }).out).toEqual([2, 10, 30]);
    expect(computeNodeOutputs("listSortNode", { list: [10, 2, 30] }, { numeric: true, direction: "desc" }).out).toEqual([30, 10, 2]);
    expect(computeNodeOutputs("listSortNode", { list: ["banana", "apple", "cherry"] }, { numeric: false, direction: "asc" }).out).toEqual(["apple", "banana", "cherry"]);
  });

  it("listSliceNode: extracts sub-arrays", () => {
    expect(computeNodeOutputs("listSliceNode", { list: [1, 2, 3, 4, 5], start: 1, end: 3 }).out).toEqual([2, 3]);
  });

  it("listFrequencyNode: tallies occurrences and generates report", () => {
    const list = ["apple", "banana", "Apple", "cherry", "banana", "banana"];
    const res = computeNodeOutputs("listFrequencyNode", { list }, { caseSensitive: false, minCount: 1, topN: 0 });
    expect(res.values).toEqual(["banana", "apple", "cherry"]);
    expect(res.counts).toEqual([3, 2, 1]);
    expect(res.unique).toBe(3);
    expect(res.report).toContain("banana: 3");
  });

  it("listUniqueNode: removes duplicates preserving initial appearance", () => {
    const list = ["a", "b", "A", "c", "b"];
    expect(computeNodeOutputs("listUniqueNode", { list }, { caseSensitive: false }).out).toEqual(["a", "b", "c"]);
    expect(computeNodeOutputs("listUniqueNode", { list }, { caseSensitive: true }).out).toEqual(["a", "b", "A", "c"]);
  });

  it("listCountItemNode & listContainsNode: counts item occurrences and checks presence", () => {
    const list = ["dog", "cat", "dog", "bird"];
    expect(computeNodeOutputs("listCountItemNode", { list, item: "dog" }, { caseSensitive: false }).count).toBe(2);
    expect(computeNodeOutputs("listCountItemNode", { list, item: "DOG" }, { caseSensitive: true }).count).toBe(0);

    expect(computeNodeOutputs("listContainsNode", { list, value: "cat" })).toEqual({ out: true, index: 1 });
    expect(computeNodeOutputs("listContainsNode", { list, value: "fish" })).toEqual({ out: false, index: -1 });
  });
});

describe("Control Flow Category - Exhaustive Unit Tests", () => {
  it("ifElseTrigger: branches to onTrue or onFalse", async () => {
    let res = await handleTriggerOperation("ifElseTrigger", { condition: true }, {}, "inTrigger");
    expect(res.nextTriggerPort).toBe("onTrue");

    res = await handleTriggerOperation("ifElseTrigger", { condition: false }, {}, "inTrigger");
    expect(res.nextTriggerPort).toBe("onFalse");

    res = await handleTriggerOperation("ifElseTrigger", { condition: "5 > 2" }, {}, "inTrigger");
    expect(res.nextTriggerPort).toBe("onTrue");
  });

  it("condValue: chooses value based on condition", () => {
    expect(computeNodeOutputs("condValue", { condition: true, trueVal: "A", falseVal: "B" }).out).toBe("A");
    expect(computeNodeOutputs("condValue", { condition: false, trueVal: "A", falseVal: "B" }).out).toBe("B");
  });

  it("forLoopNode & whileLoopNode: tracks iterations in config", () => {
    expect(computeNodeOutputs("forLoopNode", {}, { index: 4 }).index).toBe(4);
    expect(computeNodeOutputs("whileLoopNode", {}, { iteration: 7 }).iteration).toBe(7);
  });

  it("counterNode: increments, decrements, and resets count", async () => {
    let res = await handleTriggerOperation("counterNode", {}, { count: 10 }, "incTrigger");
    expect(res.updatedConfig?.count).toBe(11);

    res = await handleTriggerOperation("counterNode", {}, { count: 10 }, "decTrigger");
    expect(res.updatedConfig?.count).toBe(9);

    res = await handleTriggerOperation("counterNode", {}, { count: 10 }, "resetTrigger");
    expect(res.updatedConfig?.count).toBe(0);
  });

  it("rangeNode: computes inRange, above, below and adjusts counter on check", async () => {
    const passiveIn = computeNodeOutputs("rangeNode", { value: 5 }, { min: 0, max: 10, count: 0 });
    expect(passiveIn).toEqual({ inRange: true, above: false, below: false, count: 0 });

    const passiveAbove = computeNodeOutputs("rangeNode", { value: 15 }, { min: 0, max: 10, count: 0 });
    expect(passiveAbove).toEqual({ inRange: false, above: true, below: false, count: 0 });

    let res = await handleTriggerOperation("rangeNode", { value: 5 }, { min: 0, max: 10, count: 2 }, "checkTrigger");
    expect(res.updatedConfig?.count).toBe(3);

    res = await handleTriggerOperation("rangeNode", { value: 15 }, { min: 0, max: 10, count: 2 }, "checkTrigger");
    expect(res.updatedConfig?.count).toBe(1);

    res = await handleTriggerOperation("rangeNode", { value: 5 }, { min: 0, max: 10, count: 5, initialCount: 0 }, "resetTrigger");
    expect(res.updatedConfig?.count).toBe(0);
  });

  it("gateNode: passes trigger when open and stops when closed", async () => {
    expect((await handleTriggerOperation("gateNode", { open: true }, {}, "inTrigger")).nextTriggerPort).toBe("outTrigger");
    expect((await handleTriggerOperation("gateNode", { open: false }, {}, "inTrigger")).nextTriggerPort).toBeNull();
  });

  it("onceNode: allows one trigger until reset", async () => {
    let res = await handleTriggerOperation("onceNode", {}, { fired: false }, "inTrigger");
    expect(res.nextTriggerPort).toBe("outTrigger");
    expect(res.updatedConfig?.fired).toBe(true);

    res = await handleTriggerOperation("onceNode", {}, { fired: true }, "inTrigger");
    expect(res.nextTriggerPort).toBeNull();

    res = await handleTriggerOperation("onceNode", {}, { fired: true }, "resetTrigger");
    expect(res.nextTriggerPort).toBeNull();
    expect(res.updatedConfig?.fired).toBe(false);
  });

  it("sequenceNode: cycles sequentially out1 -> out2 -> out3", async () => {
    let res = await handleTriggerOperation("sequenceNode", {}, { step: 0 }, "inTrigger");
    expect(res.nextTriggerPort).toBe("out1");
    expect(res.updatedConfig?.step).toBe(1);

    res = await handleTriggerOperation("sequenceNode", {}, { step: 1 }, "inTrigger");
    expect(res.nextTriggerPort).toBe("out2");
    expect(res.updatedConfig?.step).toBe(2);

    res = await handleTriggerOperation("sequenceNode", {}, { step: 2 }, "inTrigger");
    expect(res.nextTriggerPort).toBe("out3");
    expect(res.updatedConfig?.step).toBe(0);
  });
});

describe("Outputs, AI, NN, and Device Lab - Exhaustive Unit Tests", () => {
  it("loggerNode, textOutputNode, assertNode, valueListNode, gaugeNode", async () => {
    const logRes = await handleTriggerOperation("loggerNode", { value: "test msg" }, { logs: [] }, "inTrigger");
    expect(logRes.nextTriggerPort).toBe("outTrigger");
    expect(logRes.updatedConfig?.logs.length).toBe(1);

    expect(computeNodeOutputs("textOutputNode", { value: "hello" }).value).toBe("hello");

    expect(computeNodeOutputs("assertNode", { value: 42, expected: 42 }).pass).toBe(true);
    expect(computeNodeOutputs("assertNode", { value: "5", expected: 5 }).pass).toBe(true);
    expect(computeNodeOutputs("assertNode", { value: 10, expected: 20 }).pass).toBe(false);

    const valListRes = await handleTriggerOperation("valueListNode", { value: "alpha" }, { values: [] }, "inTrigger");
    expect(valListRes.updatedConfig?.values).toEqual(["alpha"]);

    expect(computeNodeOutputs("gaugeNode", { value: 50 }, { min: 0, max: 100 }).percent).toBe(50);
    expect(computeNodeOutputs("gaugeNode", { value: 120 }, { min: 0, max: 100 }).percent).toBe(100);
  });

  it("Neural Network nodes: thresholdNeuron, maxSelectorNode, synapseNode, leakyIntegrateFire", async () => {
    expect(computeNodeOutputs("thresholdNeuron", { value: 8, threshold: 5 }, { mode: "above" })).toEqual({ fired: true, out: 8 });
    expect(computeNodeOutputs("thresholdNeuron", { value: 3, threshold: 5 }, { mode: "above" })).toEqual({ fired: false, out: null });
    expect(computeNodeOutputs("thresholdNeuron", { value: 3, threshold: 5 }, { mode: "below" })).toEqual({ fired: true, out: 3 });

    expect(computeNodeOutputs("maxSelectorNode", { a: 10, b: 25, c: 5 }).out).toBe(25);

    expect(computeNodeOutputs("synapseNode", { in: 10 }, { weight: 1.5, inhibitory: false }).out).toBe(15);
    expect(computeNodeOutputs("synapseNode", { in: 10 }, { weight: 1.5, inhibitory: true }).out).toBe(-15);

    let lif = await handleTriggerOperation("leakyIntegrateFire", { input: 1.2 }, { potential: 0, threshold: 1, leak: 0.1, resetValue: 0 }, "inTrigger");
    expect(lif.nextTriggerPort).toBe("spike");
    expect(lif.updatedConfig?.potential).toBe(0);

    lif = await handleTriggerOperation("leakyIntegrateFire", { input: 0.5 }, { potential: 0, threshold: 1, leak: 0.1, resetValue: 0 }, "inTrigger");
    expect(lif.nextTriggerPort).toBeNull();
    expect(lif.updatedConfig?.potential).toBe(0.5);
  });

  it("AI Model nodes: imageInputGrid, denseLayer, conv1dLayer, outputLayerNode", () => {
    expect(computeNodeOutputs("imageInputGrid", {}, { cellValues: [0.1, 0.2, 0.3] }).values).toEqual([0.1, 0.2, 0.3]);

    const denseOut = computeNodeOutputs("denseLayer", { in: [1, 0, 1, 0] }, { neurons: 4, activation: "relu", seed: 42 });
    expect(Array.isArray(denseOut.out)).toBe(true);
    expect(denseOut.out.length).toBe(4);

    const convOut = computeNodeOutputs("conv1dLayer", { in: [1, 2, 3, 4, 5] }, { filters: 2, kernelSize: 3, stride: 1, activation: "relu", seed: 42 });
    expect(Array.isArray(convOut.out)).toBe(true);
    expect(convOut.out.length).toBe(6); // (5 - 3)/1 + 1 = 3 positions * 2 filters = 6

    const outLayer = computeNodeOutputs("outputLayerNode", { in: [0.2, 0.9, 0.4] });
    expect(outLayer.winner).toBe(1);
    expect(outLayer.out).toEqual([0.2, 0.9, 0.4]);
  });

  it("Device Lab nodes: wifiScan, wifiConnect, bleScan, usbSerialSend", async () => {
    const wifiScan = await handleTriggerOperation("wifiScan", {}, { band: "2.4" }, "inTrigger");
    expect(wifiScan.nextTriggerPort).toBe("outTrigger");
    expect(wifiScan.updatedConfig?.networks.length).toBeGreaterThan(0);

    const wifiConn = await handleTriggerOperation("wifiConnect", { ssid: "MyWiFi", password: "securepassword123" }, {}, "inTrigger");
    expect(wifiConn.updatedConfig?.connected).toBe(true);
    expect(wifiConn.updatedConfig?.ip).toBe("192.168.1.42");

    const wifiFail = await handleTriggerOperation("wifiConnect", { ssid: "MyWiFi", password: "short" }, {}, "inTrigger");
    expect(wifiFail.updatedConfig?.connected).toBe(false);

    const ble = await handleTriggerOperation("bleScan", {}, {}, "inTrigger");
    expect(ble.updatedConfig?.devices.length).toBeGreaterThan(0);

    const serial = await handleTriggerOperation("usbSerialSend", { text: "PING" }, {}, "inTrigger");
    expect(serial.updatedConfig?.sent).toBe(true);
    expect(serial.updatedConfig?.lastText).toBe("PING");
  });
});
