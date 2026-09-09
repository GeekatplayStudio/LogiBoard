import type { Layer } from "@/components/node-editor/store/types";

export const ROBOTICS_PROCESSING_LAYERS: Layer[] = [
    // 5. analytics/PerformanceCalc.ts
    {
      id: "layer_perf_calc",
      name: "PerformanceCalc.ts",
      folder: "analytics",
      nodes: [
        {
          id: "perf_temp_in",
          type: "layerInputNode",
          position: { x: 60, y: 100 },
          data: {
            type: "layerInputNode",
            label: "Import Clean Temp",
            inputs: [{ id: "inTrigger", name: "In", type: "trigger" }],
            outputs: [
              { id: "value", name: "Value", type: "data", dataType: "any" },
              { id: "outTrigger", name: "Trigger", type: "trigger" },
            ],
            config: { sourceChannel: "[SignalFilter.ts] cleanTemp", sourceNodeId: "filt_export" },
          },
        },
        {
          id: "perf_math",
          type: "mathNode",
          position: { x: 300, y: 100 },
          data: {
            type: "mathNode",
            label: "Calculate Load Factor",
            inputs: [{ id: "a", name: "a", type: "data", dataType: "number", value: 0 }],
            outputs: [{ id: "result", name: "Result", type: "data", dataType: "number" }],
            config: { expression: "a * 1.45" },
          },
        },
        {
          id: "perf_export",
          type: "layerOutputNode",
          position: { x: 580, y: 100 },
          data: {
            type: "layerOutputNode",
            label: "Export Load Index",
            inputs: [
              { id: "inTrigger", name: "In", type: "trigger" },
              { id: "value", name: "Value", type: "data", dataType: "any", value: 0 },
            ],
            outputs: [
              { id: "outTrigger", name: "Out", type: "trigger" },
              { id: "value", name: "Value", type: "data", dataType: "any" },
            ],
            config: { channelName: "loadIndex" },
          },
        },
      ],
      edges: [
        {
          id: "e_perf_1",
          source: "perf_temp_in",
          sourceHandle: "value",
          target: "perf_math",
          targetHandle: "a",
        },
        {
          id: "e_perf_2",
          source: "perf_math",
          sourceHandle: "result",
          target: "perf_export",
          targetHandle: "value",
        },
      ],
    },

    // 6. analytics/AnomalyDetector.ts
    {
      id: "layer_anomaly_detector",
      name: "AnomalyDetector.ts",
      folder: "analytics",
      nodes: [
        {
          id: "anom_load_in",
          type: "layerInputNode",
          position: { x: 60, y: 80 },
          data: {
            type: "layerInputNode",
            label: "Import Load",
            inputs: [{ id: "inTrigger", name: "In", type: "trigger" }],
            outputs: [
              { id: "value", name: "Value", type: "data", dataType: "any" },
              { id: "outTrigger", name: "Trigger", type: "trigger" },
            ],
            config: { sourceChannel: "[PerformanceCalc.ts] loadIndex", sourceNodeId: "perf_export" },
          },
        },
        {
          id: "anom_compare",
          type: "compareNode",
          position: { x: 300, y: 80 },
          data: {
            type: "compareNode",
            label: "Threshold > 50",
            inputs: [
              { id: "a", name: "A", type: "data", dataType: "number", value: 0 },
              { id: "b", name: "B", type: "data", dataType: "number", value: 50 },
            ],
            outputs: [{ id: "result", name: "Result", type: "data", dataType: "boolean" }],
            config: { op: ">" },
          },
        },
        {
          id: "anom_export",
          type: "layerOutputNode",
          position: { x: 560, y: 80 },
          data: {
            type: "layerOutputNode",
            label: "Export Alert Trigger",
            inputs: [
              { id: "inTrigger", name: "In", type: "trigger" },
              { id: "value", name: "Value", type: "data", dataType: "any", value: 0 },
            ],
            outputs: [
              { id: "outTrigger", name: "Out", type: "trigger" },
              { id: "value", name: "Value", type: "data", dataType: "any" },
            ],
            config: { channelName: "overheatAlert" },
          },
        },
      ],
      edges: [
        {
          id: "e_anom_1",
          source: "anom_load_in",
          sourceHandle: "value",
          target: "anom_compare",
          targetHandle: "a",
        },
        {
          id: "e_anom_2",
          source: "anom_compare",
          sourceHandle: "result",
          target: "anom_export",
          targetHandle: "value",
        },
      ],
    },

    // 7. ai/PromptEngine.ts
    {
      id: "layer_prompt_engine",
      name: "PromptEngine.ts",
      folder: "ai",
      nodes: [
        {
          id: "prompt_alert_in",
          type: "layerInputNode",
          position: { x: 60, y: 90 },
          data: {
            type: "layerInputNode",
            label: "Import Alert",
            inputs: [{ id: "inTrigger", name: "In", type: "trigger" }],
            outputs: [
              { id: "value", name: "Value", type: "data", dataType: "any" },
              { id: "outTrigger", name: "Trigger", type: "trigger" },
            ],
            config: { sourceChannel: "[AnomalyDetector.ts] overheatAlert", sourceNodeId: "anom_export" },
          },
        },
        {
          id: "prompt_template",
          type: "templateNode",
          position: { x: 300, y: 90 },
          data: {
            type: "templateNode",
            label: "System Prompt Gen",
            inputs: [{ id: "a", name: "Alert", type: "data", dataType: "any", value: "" }],
            outputs: [{ id: "out", name: "Prompt", type: "data", dataType: "string" }],
            config: { template: "Emergency override active: status={a}. Recalibrate speed profile immediately." },
          },
        },
        {
          id: "prompt_export",
          type: "layerOutputNode",
          position: { x: 580, y: 90 },
          data: {
            type: "layerOutputNode",
            label: "Export AI Prompt",
            inputs: [
              { id: "inTrigger", name: "In", type: "trigger" },
              { id: "value", name: "Value", type: "data", dataType: "any", value: "" },
            ],
            outputs: [
              { id: "outTrigger", name: "Out", type: "trigger" },
              { id: "value", name: "Value", type: "data", dataType: "any" },
            ],
            config: { channelName: "aiPrompt" },
          },
        },
      ],
      edges: [
        {
          id: "e_prompt_1",
          source: "prompt_alert_in",
          sourceHandle: "value",
          target: "prompt_template",
          targetHandle: "a",
        },
        {
          id: "e_prompt_2",
          source: "prompt_template",
          sourceHandle: "out",
          target: "prompt_export",
          targetHandle: "value",
        },
      ],
    },

    // 8. ai/InferenceAgent.ts
    {
      id: "layer_inference_agent",
      name: "InferenceAgent.ts",
      folder: "ai",
      nodes: [
        {
          id: "inf_prompt_in",
          type: "layerInputNode",
          position: { x: 60, y: 100 },
          data: {
            type: "layerInputNode",
            label: "Import AI Prompt",
            inputs: [{ id: "inTrigger", name: "In", type: "trigger" }],
            outputs: [
              { id: "value", name: "Value", type: "data", dataType: "any" },
              { id: "outTrigger", name: "Trigger", type: "trigger" },
            ],
            config: { sourceChannel: "[PromptEngine.ts] aiPrompt", sourceNodeId: "prompt_export" },
          },
        },
        {
          id: "inf_decision_const",
          type: "constNum",
          position: { x: 300, y: 100 },
          data: {
            type: "constNum",
            label: "Target Speed Limit",
            inputs: [],
            outputs: [{ id: "value", name: "Value", type: "data", dataType: "number" }],
            config: { value: 65 },
          },
        },
        {
          id: "inf_export",
          type: "layerOutputNode",
          position: { x: 540, y: 100 },
          data: {
            type: "layerOutputNode",
            label: "Export AI Speed",
            inputs: [
              { id: "inTrigger", name: "In", type: "trigger" },
              { id: "value", name: "Value", type: "data", dataType: "any", value: 65 },
            ],
            outputs: [
              { id: "outTrigger", name: "Out", type: "trigger" },
              { id: "value", name: "Value", type: "data", dataType: "any" },
            ],
            config: { channelName: "aiSpeedLimit" },
          },
        },
      ],
      edges: [
        {
          id: "e_inf_1",
          source: "inf_decision_const",
          sourceHandle: "value",
          target: "inf_export",
          targetHandle: "value",
        },
      ],
    },

];
