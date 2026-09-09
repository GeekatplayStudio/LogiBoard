import type { Layer } from "@/components/node-editor/store/types";

export const ROBOTICS_OUTPUT_LAYERS: Layer[] = [
    // 9. actuators/MotorController.ts
    {
      id: "layer_motor_controller",
      name: "MotorController.ts",
      folder: "actuators",
      nodes: [
        {
          id: "motor_speed_in",
          type: "layerInputNode",
          position: { x: 60, y: 90 },
          data: {
            type: "layerInputNode",
            label: "Import AI Limit",
            inputs: [{ id: "inTrigger", name: "In", type: "trigger" }],
            outputs: [
              { id: "value", name: "Value", type: "data", dataType: "any" },
              { id: "outTrigger", name: "Trigger", type: "trigger" },
            ],
            config: { sourceChannel: "[InferenceAgent.ts] aiSpeedLimit", sourceNodeId: "inf_export" },
          },
        },
        {
          id: "motor_lerp",
          type: "lerpNode",
          position: { x: 300, y: 90 },
          data: {
            type: "lerpNode",
            label: "Smooth Interpolator",
            inputs: [
              { id: "a", name: "A", type: "data", dataType: "number", value: 20 },
              { id: "b", name: "B", type: "data", dataType: "number", value: 65 },
              { id: "t", name: "T", type: "data", dataType: "number", value: 0.8 },
            ],
            outputs: [{ id: "out", name: "Out", type: "data", dataType: "number" }],
          },
        },
        {
          id: "motor_export",
          type: "layerOutputNode",
          position: { x: 560, y: 90 },
          data: {
            type: "layerOutputNode",
            label: "Export PWM Signal",
            inputs: [
              { id: "inTrigger", name: "In", type: "trigger" },
              { id: "value", name: "Value", type: "data", dataType: "any", value: 0 },
            ],
            outputs: [
              { id: "outTrigger", name: "Out", type: "trigger" },
              { id: "value", name: "Value", type: "data", dataType: "any" },
            ],
            config: { channelName: "motorPWM" },
          },
        },
      ],
      edges: [
        {
          id: "e_motor_1",
          source: "motor_speed_in",
          sourceHandle: "value",
          target: "motor_lerp",
          targetHandle: "b",
        },
        {
          id: "e_motor_2",
          source: "motor_lerp",
          sourceHandle: "out",
          target: "motor_export",
          targetHandle: "value",
        },
      ],
    },

    // 10. actuators/SafetyOverride.ts
    {
      id: "layer_safety_override",
      name: "SafetyOverride.ts",
      folder: "actuators",
      nodes: [
        {
          id: "safe_pwm_in",
          type: "layerInputNode",
          position: { x: 60, y: 80 },
          data: {
            type: "layerInputNode",
            label: "Import Motor PWM",
            inputs: [{ id: "inTrigger", name: "In", type: "trigger" }],
            outputs: [
              { id: "value", name: "Value", type: "data", dataType: "any" },
              { id: "outTrigger", name: "Trigger", type: "trigger" },
            ],
            config: { sourceChannel: "[MotorController.ts] motorPWM", sourceNodeId: "motor_export" },
          },
        },
        {
          id: "safe_round",
          type: "roundToNode",
          position: { x: 300, y: 80 },
          data: {
            type: "roundToNode",
            label: "Round PWM Signal",
            inputs: [{ id: "value", name: "Value", type: "data", dataType: "number", value: 0 }],
            outputs: [{ id: "out", name: "Out", type: "data", dataType: "number" }],
            config: { decimals: 0 },
          },
        },
        {
          id: "safe_export",
          type: "layerOutputNode",
          position: { x: 540, y: 80 },
          data: {
            type: "layerOutputNode",
            label: "Export Verified PWM",
            inputs: [
              { id: "inTrigger", name: "In", type: "trigger" },
              { id: "value", name: "Value", type: "data", dataType: "any", value: 0 },
            ],
            outputs: [
              { id: "outTrigger", name: "Out", type: "trigger" },
              { id: "value", name: "Value", type: "data", dataType: "any" },
            ],
            config: { channelName: "finalPWM" },
          },
        },
      ],
      edges: [
        {
          id: "e_safe_1",
          source: "safe_pwm_in",
          sourceHandle: "value",
          target: "safe_round",
          targetHandle: "value",
        },
        {
          id: "e_safe_2",
          source: "safe_round",
          sourceHandle: "out",
          target: "safe_export",
          targetHandle: "value",
        },
      ],
    },

    // 11. dashboard/MetricVisualizer.ts
    {
      id: "layer_metric_viz",
      name: "MetricVisualizer.ts",
      folder: "dashboard",
      nodes: [
        {
          id: "viz_battery_in",
          type: "layerInputNode",
          position: { x: 60, y: 80 },
          data: {
            type: "layerInputNode",
            label: "Import Battery %",
            inputs: [{ id: "inTrigger", name: "In", type: "trigger" }],
            outputs: [
              { id: "value", name: "Value", type: "data", dataType: "any" },
              { id: "outTrigger", name: "Trigger", type: "trigger" },
            ],
            config: { sourceChannel: "[TelemetryStream.ts] batteryLevel", sourceNodeId: "telem_battery_exp" },
          },
        },
        {
          id: "viz_gauge",
          type: "gaugeNode",
          position: { x: 300, y: 80 },
          data: {
            type: "gaugeNode",
            label: "Battery Gauge HUD",
            inputs: [{ id: "value", name: "Value", type: "data", dataType: "number", value: 0 }],
            outputs: [{ id: "percent", name: "Percent", type: "data", dataType: "number" }],
            config: { min: 0, max: 100 },
          },
        },
      ],
      edges: [
        {
          id: "e_viz_1",
          source: "viz_battery_in",
          sourceHandle: "value",
          target: "viz_gauge",
          targetHandle: "value",
        },
      ],
    },

    // 12. dashboard/CloudRelay.ts
    {
      id: "layer_cloud_relay",
      name: "CloudRelay.ts",
      folder: "dashboard",
      nodes: [
        {
          id: "relay_pwm_in",
          type: "layerInputNode",
          position: { x: 60, y: 80 },
          data: {
            type: "layerInputNode",
            label: "Import Verified PWM",
            inputs: [{ id: "inTrigger", name: "In", type: "trigger" }],
            outputs: [
              { id: "value", name: "Value", type: "data", dataType: "any" },
              { id: "outTrigger", name: "Trigger", type: "trigger" },
            ],
            config: { sourceChannel: "[SafetyOverride.ts] finalPWM", sourceNodeId: "safe_export" },
          },
        },
        {
          id: "relay_json",
          type: "jsonStringifyNode",
          position: { x: 300, y: 80 },
          data: {
            type: "jsonStringifyNode",
            label: "Format Cloud Packet",
            inputs: [{ id: "value", name: "Value", type: "data", dataType: "any", value: "" }],
            outputs: [{ id: "out", name: "JSON", type: "data", dataType: "string" }],
            config: { pretty: true },
          },
        },
        {
          id: "relay_logger",
          type: "loggerNode",
          position: { x: 560, y: 80 },
          data: {
            type: "loggerNode",
            label: "Console Dispatch",
            inputs: [
              { id: "inTrigger", name: "Log", type: "trigger" },
              { id: "value", name: "Value", type: "data", dataType: "any", value: "" },
            ],
            outputs: [{ id: "outTrigger", name: "Out", type: "trigger" }],
          },
        },
      ],
      edges: [
        {
          id: "e_relay_1",
          source: "relay_pwm_in",
          sourceHandle: "value",
          target: "relay_json",
          targetHandle: "value",
        },
        {
          id: "e_relay_2",
          source: "relay_json",
          sourceHandle: "out",
          target: "relay_logger",
          targetHandle: "value",
        },
      ],
    },
];
