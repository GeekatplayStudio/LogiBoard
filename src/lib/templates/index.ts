export interface WorkflowTemplate {
  id: string;
  name: string;
  category: "Home Automation" | "AI & Neural" | "Data & NLP" | "Signal Processing" | "Multi-Layer";
  description: string;
  nodeCount: number;
  edgeCount: number;
  jsonContent: string;
}

export const WORKFLOW_TEMPLATES: WorkflowTemplate[] = [
  {
    id: "smart-home-thermostat",
    name: "Smart Home HVAC Thermostat",
    category: "Home Automation",
    description: "Monitors room temp, calculates delta against target setpoint, applies threshold hysteresis, and triggers heating counter.",
    nodeCount: 9,
    edgeCount: 8,
    jsonContent: JSON.stringify({
      version: 1,
      name: "Smart Home HVAC Thermostat",
      description: "Monitors room temperature, calculates deviation against target setpoint, applies clamping and hysteresis, and triggers heating or cooling actuators while tracking cycle count.",
      nodes: [
        {
          id: "th_trig",
          type: "triggerInput",
          position: { x: 80, y: 80 },
          data: {
            label: "Thermostat Poll",
            type: "triggerInput",
            inputs: [],
            outputs: [{ id: "triggerOut", name: "Trigger", type: "trigger" }],
            config: {},
            executionState: "idle"
          }
        },
        {
          id: "th_room_temp",
          type: "constNum",
          position: { x: 80, y: 240 },
          data: {
            label: "Room Temp (°C)",
            type: "constNum",
            inputs: [],
            outputs: [{ id: "value", name: "Value", type: "data", dataType: "number" }],
            config: { value: 18.5 },
            executionState: "idle"
          }
        },
        {
          id: "th_setpoint",
          type: "constNum",
          position: { x: 80, y: 400 },
          data: {
            label: "Target Setpoint (°C)",
            type: "constNum",
            inputs: [],
            outputs: [{ id: "value", name: "Value", type: "data", dataType: "number" }],
            config: { value: 21.0 },
            executionState: "idle"
          }
        },
        {
          id: "th_diff",
          type: "mathNode",
          position: { x: 380, y: 240 },
          data: {
            label: "Temp Delta (Target - Room)",
            type: "mathNode",
            inputs: [
              { id: "a", name: "A", type: "data", value: 0 },
              { id: "b", name: "B", type: "data", value: 0 }
            ],
            outputs: [{ id: "out", name: "Result", type: "data" }],
            config: { expression: "b - a" },
            executionState: "idle"
          }
        },
        {
          id: "th_needs_heat",
          type: "compareNode",
          position: { x: 680, y: 240 },
          data: {
            label: "Delta > 1.5°C",
            type: "compareNode",
            inputs: [
              { id: "a", name: "A", type: "data", dataType: "number", value: 0 },
              { id: "b", name: "B", type: "data", dataType: "number", value: 1.5 }
            ],
            outputs: [{ id: "out", name: "Result", type: "data", dataType: "boolean" }],
            config: { op: ">" },
            executionState: "idle"
          }
        },
        {
          id: "th_branch",
          type: "ifElseTrigger",
          position: { x: 980, y: 80 },
          data: {
            label: "Heating Demand",
            type: "ifElseTrigger",
            inputs: [
              { id: "inTrigger", name: "Check", type: "trigger" },
              { id: "condition", name: "Condition", type: "data", value: "true" }
            ],
            outputs: [
              { id: "onTrue", name: "Heat On", type: "trigger" },
              { id: "onFalse", name: "Standby", type: "trigger" }
            ],
            config: {},
            executionState: "idle"
          }
        },
        {
          id: "th_heat_counter",
          type: "counterNode",
          position: { x: 1280, y: 80 },
          data: {
            label: "Heating Cycles",
            type: "counterNode",
            inputs: [
              { id: "incTrigger", name: "Inc", type: "trigger" },
              { id: "decTrigger", name: "Dec", type: "trigger" },
              { id: "resetTrigger", name: "Reset", type: "trigger" }
            ],
            outputs: [{ id: "count", name: "Count", type: "data", dataType: "number" }],
            config: { count: 0 },
            executionState: "idle"
          }
        },
        {
          id: "th_msg",
          type: "constString",
          position: { x: 980, y: 400 },
          data: {
            label: "Status Message",
            type: "constString",
            inputs: [],
            outputs: [{ id: "value", name: "Value", type: "data", dataType: "string" }],
            config: { value: "HEATING ACTIVATED: Boiler ignited." },
            executionState: "idle"
          }
        },
        {
          id: "th_logger",
          type: "loggerNode",
          position: { x: 1580, y: 80 },
          data: {
            label: "HVAC Log",
            type: "loggerNode",
            inputs: [
              { id: "inTrigger", name: "Log", type: "trigger" },
              { id: "value", name: "Value", type: "data", value: "" }
            ],
            outputs: [{ id: "outTrigger", name: "Out", type: "trigger" }],
            config: { logs: [] },
            executionState: "idle"
          }
        }
      ],
      edges: [
        { id: "e_th_1", source: "th_room_temp", sourceHandle: "value", target: "th_diff", targetHandle: "a" },
        { id: "e_th_2", source: "th_setpoint", sourceHandle: "value", target: "th_diff", targetHandle: "b" },
        { id: "e_th_3", source: "th_diff", sourceHandle: "out", target: "th_needs_heat", targetHandle: "a" },
        { id: "e_th_4", source: "th_trig", sourceHandle: "triggerOut", target: "th_branch", targetHandle: "inTrigger" },
        { id: "e_th_5", source: "th_needs_heat", sourceHandle: "out", target: "th_branch", targetHandle: "condition" },
        { id: "e_th_6", source: "th_branch", sourceHandle: "onTrue", target: "th_heat_counter", targetHandle: "incTrigger" },
        { id: "e_th_7", source: "th_msg", sourceHandle: "value", target: "th_logger", targetHandle: "value" },
        { id: "e_th_8", source: "th_branch", sourceHandle: "onTrue", target: "th_logger", targetHandle: "inTrigger" }
      ]
    }, null, 2),
  },
  {
    id: "text-nlp-classifier",
    name: "NLP Text Classifier & Keyword Extractor",
    category: "Data & NLP",
    description: "Tokenizes incoming text stream, computes word frequencies, extracts rankings, and formats a summary report.",
    nodeCount: 5,
    edgeCount: 5,
    jsonContent: JSON.stringify({
      version: 1,
      name: "NLP Text Classifier & Keyword Extractor",
      nodes: [
        {
          id: "nlp_input",
          type: "textAreaInput",
          position: { x: 80, y: 80 },
          data: {
            label: "Incoming Article",
            type: "textAreaInput",
            inputs: [],
            outputs: [{ id: "value", name: "Value", type: "data", dataType: "string" }],
            config: { value: "AI models process data. Neural networks learn features from data. AI models scale." },
            executionState: "idle"
          }
        },
        {
          id: "nlp_lower",
          type: "stringOpNode",
          position: { x: 380, y: 80 },
          data: {
            label: "Lowercase Normalizer",
            type: "stringOpNode",
            inputs: [{ id: "text", name: "Text", type: "data", dataType: "string", value: "" }],
            outputs: [{ id: "out", name: "Out", type: "data" }],
            config: { op: "lowercase" },
            executionState: "idle"
          }
        },
        {
          id: "nlp_split",
          type: "splitTextNode",
          position: { x: 680, y: 80 },
          data: {
            label: "Tokenize Words",
            type: "splitTextNode",
            inputs: [{ id: "text", name: "Text", type: "data", dataType: "string", value: "" }],
            outputs: [
              { id: "list", name: "List", type: "data" },
              { id: "count", name: "Count", type: "data", dataType: "number" }
            ],
            config: { mode: "whitespace" },
            executionState: "idle"
          }
        },
        {
          id: "nlp_freq",
          type: "listFrequencyNode",
          position: { x: 980, y: 80 },
          data: {
            label: "Frequency Ranker",
            type: "listFrequencyNode",
            inputs: [{ id: "list", name: "List", type: "data", value: [] }],
            outputs: [
              { id: "values", name: "Values", type: "data" },
              { id: "counts", name: "Counts", type: "data" },
              { id: "report", name: "Report", type: "data", dataType: "string" },
              { id: "unique", name: "Unique", type: "data", dataType: "number" }
            ],
            config: { caseSensitive: false, minCount: 1, topN: 5 },
            executionState: "idle"
          }
        },
        {
          id: "nlp_tpl",
          type: "templateNode",
          position: { x: 1280, y: 80 },
          data: {
            label: "Summary Block",
            type: "templateNode",
            inputs: [
              { id: "a", name: "A", type: "data", value: "" },
              { id: "b", name: "B", type: "data", value: "" }
            ],
            outputs: [{ id: "out", name: "Out", type: "data", dataType: "string" }],
            config: { template: "Total Words: {a} | Unique Terms: {b}" },
            executionState: "idle"
          }
        }
      ],
      edges: [
        { id: "e_nlp_1", source: "nlp_input", sourceHandle: "value", target: "nlp_lower", targetHandle: "text" },
        { id: "e_nlp_2", source: "nlp_lower", sourceHandle: "out", target: "nlp_split", targetHandle: "text" },
        { id: "e_nlp_3", source: "nlp_split", sourceHandle: "list", target: "nlp_freq", targetHandle: "list" },
        { id: "e_nlp_4", source: "nlp_split", sourceHandle: "count", target: "nlp_tpl", targetHandle: "a" },
        { id: "e_nlp_5", source: "nlp_freq", sourceHandle: "unique", target: "nlp_tpl", targetHandle: "b" }
      ]
    }, null, 2),
  },
  {
    id: "neural-signal-processor",
    name: "Neural Signal Processor & Synapse Matrix",
    category: "Signal Processing",
    description: "Feeds sensory inputs through synaptic weighting channels, tests threshold firing, and selects winning channel.",
    nodeCount: 6,
    edgeCount: 5,
    jsonContent: JSON.stringify({
      version: 1,
      name: "Neural Signal Processor & Winner Selector",
      nodes: [
        {
          id: "sig_ch1",
          type: "constNum",
          position: { x: 80, y: 80 },
          data: {
            label: "Channel 1 Signal",
            type: "constNum",
            inputs: [],
            outputs: [{ id: "value", name: "Value", type: "data", dataType: "number" }],
            config: { value: 4.5 },
            executionState: "idle"
          }
        },
        {
          id: "sig_ch2",
          type: "constNum",
          position: { x: 80, y: 240 },
          data: {
            label: "Channel 2 Signal",
            type: "constNum",
            inputs: [],
            outputs: [{ id: "value", name: "Value", type: "data", dataType: "number" }],
            config: { value: 8.0 },
            executionState: "idle"
          }
        },
        {
          id: "sig_syn1",
          type: "synapseNode",
          position: { x: 380, y: 80 },
          data: {
            label: "Synapse 1 (x1.5)",
            type: "synapseNode",
            inputs: [{ id: "in", name: "Signal", type: "data", dataType: "number", value: 0 }],
            outputs: [{ id: "out", name: "Out", type: "data", dataType: "number" }],
            config: { weight: 1.5, inhibitory: false },
            executionState: "idle"
          }
        },
        {
          id: "sig_syn2",
          type: "synapseNode",
          position: { x: 380, y: 240 },
          data: {
            label: "Synapse 2 (x1.2)",
            type: "synapseNode",
            inputs: [{ id: "in", name: "Signal", type: "data", dataType: "number", value: 0 }],
            outputs: [{ id: "out", name: "Out", type: "data", dataType: "number" }],
            config: { weight: 1.2, inhibitory: false },
            executionState: "idle"
          }
        },
        {
          id: "sig_max",
          type: "maxSelectorNode",
          position: { x: 680, y: 160 },
          data: {
            label: "Max Channel Selector",
            type: "maxSelectorNode",
            inputs: [
              { id: "a", name: "A", type: "data", dataType: "number", value: 0 },
              { id: "b", name: "B", type: "data", dataType: "number", value: 0 }
            ],
            outputs: [{ id: "out", name: "Max", type: "data", dataType: "number" }],
            config: { dynamicInputs: true },
            executionState: "idle"
          }
        },
        {
          id: "sig_neuron",
          type: "thresholdNeuron",
          position: { x: 980, y: 160 },
          data: {
            label: "Output Threshold Neuron",
            type: "thresholdNeuron",
            inputs: [
              { id: "threshold", name: "Threshold", type: "data", dataType: "number", value: 8.0 },
              { id: "value", name: "Value", type: "data", dataType: "number", value: 0 }
            ],
            outputs: [
              { id: "fired", name: "Fired", type: "data", dataType: "boolean" },
              { id: "out", name: "Out", type: "data", dataType: "any" }
            ],
            config: { mode: "above" },
            executionState: "idle"
          }
        }
      ],
      edges: [
        { id: "e_sig_1", source: "sig_ch1", sourceHandle: "value", target: "sig_syn1", targetHandle: "in" },
        { id: "e_sig_2", source: "sig_ch2", sourceHandle: "value", target: "sig_syn2", targetHandle: "in" },
        { id: "e_sig_3", source: "sig_syn1", sourceHandle: "out", target: "sig_max", targetHandle: "a" },
        { id: "e_sig_4", source: "sig_syn2", sourceHandle: "out", target: "sig_max", targetHandle: "b" },
        { id: "e_sig_5", source: "sig_max", sourceHandle: "out", target: "sig_neuron", targetHandle: "value" }
      ]
    }, null, 2),
  },
];
