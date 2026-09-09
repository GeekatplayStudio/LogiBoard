import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { materializeNlGraph } from "../nl-apply";
import { generateCode } from "../codegen";

describe("portal generated programs", () => {
  const graph = () => materializeNlGraph({ nodes: [
    { id: "start", type: "triggerInput" },
    { id: "import", type: "layerInputNode", config: { sourceNodeId: "export", sourceChannel: "[Alpha] score" } },
    { id: "export", type: "layerOutputNode", config: { channelName: "score" }, inputs: { value: 42 }, wires: { inTrigger: "start.triggerOut" } },
    { id: "log", type: "loggerNode", wires: { inTrigger: "import.outTrigger", value: "import.value" } },
  ] }, "portal");

  it("executes portal triggers and live data in JavaScript", async () => {
    const { nodes, edges, problems } = graph();
    expect(problems).toEqual([]);
    const result = generateCode(nodes, edges, "javascript");
    const printed: unknown[] = [];
    const code = result.code.replace(/^main\(\);$/m, "");
    await new Function("console", `${code}\nreturn main();`)({ log: (value: unknown) => printed.push(value) });
    expect(printed).toContain(42);
  });

  it("executes the same portal workflow in Python", () => {
    const { nodes, edges } = graph();
    const result = generateCode(nodes, edges, "python");
    const printed = execFileSync("python", ["-c", result.code], { encoding: "utf8", timeout: 10000 });
    expect(printed.trim().split(/\r?\n/).filter((line) => line === "42")).toHaveLength(1);
  });

  it("warns if an exporting layer was omitted from code generation", () => {
    const { nodes, edges } = graph();
    const result = generateCode(nodes.filter((node) => node.type !== "layerOutputNode"), edges, "javascript");
    expect(result.warnings.join(" ")).toContain("include all referenced layers");
  });
});
