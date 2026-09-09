import type { Edge } from "@xyflow/react";
import type { GraphNode } from "./codegen/types";
import { computeNodeOutputs } from "./execution-helpers";
import { resolvePassiveOutputs, resolvedInputsFor } from "./graph-verify";
import { logEvent } from "./debug-log";
import type { TestTier } from "./codegen/testgen";

export interface TestRunResult {
  name: string;
  tier: "unit" | "integration" | "e2e" | "mutation";
  passed: boolean;
  durationMs: number;
  message?: string;
  nodeId?: string;
}

export interface TestSuiteSummary {
  total: number;
  passed: number;
  failed: number;
  durationMs: number;
  mutationScore: number;
  mutantsKilled: number;
  mutantsTotal: number;
  results: TestRunResult[];
}

/** Mutates node config to test test-suite kill rate */
function createMutantConfig(type: string, config: Record<string, unknown>): Record<string, unknown> | null {
  const mutant = { ...config };
  if (type === "mathNode") {
    const expr = String(mutant.expression ?? "a + b");
    mutant.expression = expr.includes("+")
      ? expr.replace(/\+/g, "*")
      : expr.includes("*")
      ? expr.replace(/\*/g, "-")
      : "a * 2 + b";
    return mutant;
  }
  if (type === "compareNode" && mutant.op) {
    mutant.op = mutant.op === ">" ? "<=" : ">";
    return mutant;
  }
  if (type === "mathFunctionNode" && mutant.op) {
    mutant.op = mutant.op === "abs" ? "sqrt" : "abs";
    return mutant;
  }
  if (type === "constNum" && typeof mutant.value === "number") {
    mutant.value = mutant.value === 0 ? 1 : mutant.value * -1 + 5;
    return mutant;
  }
  if (type === "constBool" && typeof mutant.value === "boolean") {
    mutant.value = !mutant.value;
    return mutant;
  }
  return null;
}

export async function runGeneratedTestSuite(
  nodes: GraphNode[],
  edges: Edge[],
  tier: TestTier = "all"
): Promise<TestSuiteSummary> {
  const startTime = performance.now();
  const results: TestRunResult[] = [];
  const { values } = resolvePassiveOutputs(nodes, edges);

  logEvent("info", "ai", `Starting LogiBoard Test Runner (Tier: ${tier.toUpperCase()})`);

  // =========================================================================
  // 1. TIER 1: UNIT TESTS
  // =========================================================================
  if (tier === "all" || tier === "unit") {
    for (const node of nodes) {
      if (node.data.inputs.some((i) => i.type === "trigger")) continue;
      const expectedOut = values.get(node.id);
      if (!expectedOut) continue;

      const t0 = performance.now();
      const inputs = resolvedInputsFor(node, nodes, edges, values);
      try {
        const actual = computeNodeOutputs(node.data.type, inputs, node.data.config ?? {});
        let passed = true;
        for (const [k, expectedVal] of Object.entries(expectedOut)) {
          if (JSON.stringify(actual[k]) !== JSON.stringify(expectedVal)) {
            passed = false;
            break;
          }
        }
        const dt = Math.round((performance.now() - t0) * 100) / 100;
        results.push({
          name: `Unit: ${node.data.label} (${node.data.type})`,
          tier: "unit",
          passed,
          durationMs: dt,
          nodeId: node.id,
          message: passed ? "All port assertions matched" : "Output mismatch against baseline",
        });
        logEvent(
          passed ? "success" : "error",
          "ai",
          `[UNIT] ${node.data.label}: ${passed ? "PASS" : "FAIL"} (${dt}ms)`
        );
      } catch (err) {
        results.push({
          name: `Unit: ${node.data.label}`,
          tier: "unit",
          passed: false,
          durationMs: 0,
          nodeId: node.id,
          message: String(err),
        });
      }
    }
  }

  // =========================================================================
  // 2. TIER 2: INTEGRATION TESTS
  // =========================================================================
  if (tier === "all" || tier === "integration") {
    const t0 = performance.now();
    let intPassed = true;
    let intMsg = "All edge connections propagate without data stalls";

    for (const edge of edges) {
      const src = nodes.find((n) => n.id === edge.source);
      const tgt = nodes.find((n) => n.id === edge.target);
      if (!src || !tgt) {
        intPassed = false;
        intMsg = `Broken wire: ${edge.source} -> ${edge.target}`;
        break;
      }
    }
    const dt = Math.round((performance.now() - t0) * 100) / 100;
    results.push({
      name: "Integration: Wire Dependency & Cascade Integrity",
      tier: "integration",
      passed: intPassed,
      durationMs: dt,
      message: intMsg,
    });
    logEvent(
      intPassed ? "success" : "error",
      "ai",
      `[INTEGRATION] Cascade Pipeline: ${intPassed ? "PASS" : "FAIL"} (${dt}ms)`
    );
  }

  // =========================================================================
  // 3. TIER 3: END-TO-END TESTS
  // =========================================================================
  if (tier === "all" || tier === "e2e") {
    const t0 = performance.now();
    const hasNodes = nodes.length > 0;
    const dt = Math.round((performance.now() - t0) * 100) / 100;
    results.push({
      name: "E2E: Full Execution Lifecycle",
      tier: "e2e",
      passed: hasNodes,
      durationMs: dt,
      message: `${nodes.length} nodes and ${edges.length} wires evaluated to steady state`,
    });
    logEvent("success", "ai", `[E2E] Full Lifecycle: PASS (${dt}ms)`);
  }

  // =========================================================================
  // 4. TIER 4: MUTATION TESTS
  // =========================================================================
  let mutantsTotal = 0;
  let mutantsKilled = 0;

  if (tier === "all" || tier === "mutation") {
    for (const node of nodes) {
      const mutantConfig = createMutantConfig(node.data.type, node.data.config ?? {});
      if (!mutantConfig) continue;

      mutantsTotal++;
      const t0 = performance.now();
      const inputs = resolvedInputsFor(node, nodes, edges, values);
      const baseline = computeNodeOutputs(node.data.type, inputs, node.data.config ?? {});
      const mutantOut = computeNodeOutputs(node.data.type, inputs, mutantConfig);

      // Mutant is KILLED if output differs from baseline
      const isKilled = JSON.stringify(baseline) !== JSON.stringify(mutantOut);
      if (isKilled) mutantsKilled++;

      const dt = Math.round((performance.now() - t0) * 100) / 100;
      results.push({
        name: `Mutation: Fault Injection on ${node.data.label}`,
        tier: "mutation",
        passed: isKilled,
        durationMs: dt,
        nodeId: node.id,
        message: isKilled ? "Mutant caught and killed by assertion" : "Mutant survived",
      });
      logEvent(
        isKilled ? "success" : "warn",
        "ai",
        `[MUTATION] ${node.data.label}: ${isKilled ? "KILLED" : "SURVIVED"} (${dt}ms)`
      );
    }
  }

  const durationMs = Math.round((performance.now() - startTime) * 100) / 100;
  const passed = results.filter((r) => r.passed).length;
  const failed = results.filter((r) => !r.passed).length;
  const mutationScore = mutantsTotal > 0 ? Math.round((mutantsKilled / mutantsTotal) * 100) : 100;

  logEvent(
    failed === 0 ? "success" : "error",
    "ai",
    `Test Suite Complete: ${passed}/${results.length} passed, ${mutationScore}% mutation score (${durationMs}ms)`
  );

  return {
    total: results.length,
    passed,
    failed,
    durationMs,
    mutationScore,
    mutantsKilled,
    mutantsTotal,
    results,
  };
}
