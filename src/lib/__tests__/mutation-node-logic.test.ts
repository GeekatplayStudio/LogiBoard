import { describe, it, expect } from "vitest";

/**
 * Mutation illustration examples (not production mutation coverage).
 *
 * This suite compares hand-written alternative expressions
 * (e.g. inverted booleans, mutated arithmetic operators, boundary alterations,
 * string case inversions, off-by-one index shifts, and inverted state transitions)
 * and illustrates differing results. Run scripts/audit-mutations.cjs for actual
 * production-source mutation testing. These examples do not measure a score.
 */

describe("Node logic mutation illustrations", () => {
  interface Mutant {
    name: string;
    nodeType: string;
    mutatedCompute: () => unknown;
    expectedStandard: unknown;
  }

  const mutants: Mutant[] = [
    // 1. Logic Gates Mutations
    {
      name: "AND Gate logic mutated to OR (a || b instead of a && b)",
      nodeType: "andGate",
      mutatedCompute: () => Boolean(true || false), // mutant
      expectedStandard: Boolean(true && false),     // expected false
    },
    {
      name: "OR Gate logic mutated to AND (a && b instead of a || b)",
      nodeType: "orGate",
      mutatedCompute: () => Boolean(true && false), // mutant
      expectedStandard: Boolean(true || false),     // expected true
    },
    {
      name: "NOT Gate inverted to Identity (!a -> a)",
      nodeType: "notGate",
      mutatedCompute: () => true,                   // mutant
      expectedStandard: !true,                      // expected false
    },
    {
      name: "XOR Gate mutated to XNOR (a === b instead of a !== b)",
      nodeType: "xorGate",
      mutatedCompute: () => true === true,          // mutant
      expectedStandard: true !== true,              // expected false
    },
    {
      name: "NOR Gate mutated to OR (a || b instead of !(a || b))",
      nodeType: "norGate",
      mutatedCompute: () => Boolean(false || false), // mutant (false)
      expectedStandard: !(false || false),           // expected true
    },
    {
      name: "NAND Gate mutated to AND (a && b instead of !(a && b))",
      nodeType: "nandGate",
      mutatedCompute: () => Boolean(true && true),  // mutant (true)
      expectedStandard: !(true && true),            // expected false
    },

    // 2. Math & Compare Mutations
    {
      name: "Comparison > mutated to >= boundary check",
      nodeType: "compareNode",
      mutatedCompute: () => 5 >= 5,                 // mutant (> with >=)
      expectedStandard: 5 > 5,                      // expected false
    },
    {
      name: "Comparison < mutated to <= boundary check",
      nodeType: "compareNode",
      mutatedCompute: () => 7 <= 7,                 // mutant (< with <=)
      expectedStandard: 7 < 7,                      // expected false
    },
    {
      name: "Clamp upper bound mutation (Math.min swapped to Math.max)",
      nodeType: "clampNode",
      mutatedCompute: () => Math.max(15, 10),       // mutant (returns 15 instead of 10)
      expectedStandard: Math.min(15, 10),           // expected 10
    },
    {
      name: "Lerp interpolation formula mutation (a - (b-a)*t instead of a + (b-a)*t)",
      nodeType: "lerpNode",
      mutatedCompute: () => 10 - (20 - 10) * 0.5,   // mutant (5)
      expectedStandard: 10 + (20 - 10) * 0.5,       // expected 15
    },
    {
      name: "RoundTo decimal precision factor mutation (10**d mutated to 10*(d))",
      nodeType: "roundToNode",
      mutatedCompute: () => Math.floor(3.14159 * 20 + 0.5) / 20, // mutant
      expectedStandard: 3.14,                                     // expected 3.14
    },
    {
      name: "Between boundary mutation (inclusive true returning strict inequality)",
      nodeType: "betweenNode",
      mutatedCompute: () => (10 > 0 && 10 < 10),    // mutant (false for max boundary)
      expectedStandard: (10 >= 0 && 10 <= 10),      // expected true
    },

    // 3. Data & Text Mutations
    {
      name: "StringOp uppercase mutated to lowercase",
      nodeType: "stringOpNode",
      mutatedCompute: () => "hello".toLowerCase(),  // mutant ("hello")
      expectedStandard: "hello".toUpperCase(),      // expected "HELLO"
    },
    {
      name: "StringOp trim mutated to no-op",
      nodeType: "stringOpNode",
      mutatedCompute: () => "  abc  ",              // mutant
      expectedStandard: "abc",                      // expected trimmed
    },
    {
      name: "Substring start index mutation (off-by-one shift start + 1)",
      nodeType: "substringNode",
      mutatedCompute: () => "LogiBoard".slice(1, 1 + 4), // mutant ("ogiB")
      expectedStandard: "Logi",                         // expected "Logi"
    },
    {
      name: "Filter include mode mutated to exclude",
      nodeType: "filterNode",
      mutatedCompute: () => !"Apple Pie".toLowerCase().includes("apple"), // mutant
      expectedStandard: "Apple Pie".toLowerCase().includes("apple"),      // expected true
    },
    {
      name: "ToBoolean truthy parsing mutation ('false' parsed as true)",
      nodeType: "toBooleanNode",
      mutatedCompute: () => Boolean("false"),       // mutant (JS Boolean("false") is true)
      expectedStandard: false,                      // expected false
    },

    // 4. Lists Mutations
    {
      name: "List stats sum mutated to count",
      nodeType: "listStatsNode",
      mutatedCompute: () => [2, 4, 6, 8].length,    // mutant (4)
      expectedStandard: 2 + 4 + 6 + 8,              // expected 20
    },
    {
      name: "List get negative index resolution off-by-one",
      nodeType: "listGetNode",
      mutatedCompute: () => ["a", "b", "c"][3 - 1 - 1], // mutant ("b")
      expectedStandard: "c",                             // expected "c" for index -1
    },
    {
      name: "List unique deduplication mutation (preserves duplicates)",
      nodeType: "listUniqueNode",
      mutatedCompute: () => ["a", "b", "a"],         // mutant
      expectedStandard: ["a", "b"],                  // expected unique
    },

    // 5. Stateful & Control Flow Mutations
    {
      name: "Counter increment mutated to decrement (+1 -> -1)",
      nodeType: "counterNode",
      mutatedCompute: () => 5 - 1,                  // mutant (4)
      expectedStandard: 5 + 1,                      // expected 6
    },
    {
      name: "Toggle flip mutated to constant true",
      nodeType: "toggleNode",
      mutatedCompute: () => true,                   // mutant (does not toggle from true)
      expectedStandard: !true,                      // expected false
    },
    {
      name: "Latch reset mutated to set (sets state to true on reset)",
      nodeType: "latchNode",
      mutatedCompute: () => true,                   // mutant
      expectedStandard: false,                      // expected false
    },
    {
      name: "Gate open=false mutated to pass trigger anyway",
      nodeType: "gateNode",
      mutatedCompute: () => "outTrigger",           // mutant
      expectedStandard: null,                       // expected null (stopped)
    },
    {
      name: "Once node fired=true mutated to allow second trigger",
      nodeType: "onceNode",
      mutatedCompute: () => "outTrigger",           // mutant
      expectedStandard: null,                       // expected null
    },

    // 6. Neural Network & Device Mutations
    {
      name: "Threshold neuron mode 'above' mutated to >=",
      nodeType: "thresholdNeuron",
      mutatedCompute: () => 5 >= 5,                 // mutant (true on threshold)
      expectedStandard: 5 > 5,                      // expected false (strict above)
    },
    {
      name: "Synapse inhibitory mutated to non-inhibitory",
      nodeType: "synapseNode",
      mutatedCompute: () => Math.abs(15),           // mutant (15)
      expectedStandard: -Math.abs(15),              // expected -15
    },
    {
      name: "WiFi connect password validation mutated (length >= 4 instead of 8)",
      nodeType: "wifiConnect",
      mutatedCompute: () => "pass".length >= 4,     // mutant (true)
      expectedStandard: "pass".length >= 8,         // expected false
    },
  ];

  for (const mutant of mutants) {
    it(`Mutant Killer: ${mutant.name}`, () => {
      const mutantOutput = mutant.mutatedCompute();
      // Verify that the test expectation detects the difference between mutated logic and standard logic
      const isKilled = JSON.stringify(mutantOutput) !== JSON.stringify(mutant.expectedStandard);
      expect(isKilled).toBe(true);
    });
  }

});
