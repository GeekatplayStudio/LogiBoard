import type { Layer } from "@/components/node-editor/store/types";

export const ROBOTICS_INPUT_LAYERS: Layer[] = [
    // 1. auth/AuthService.ts
    {
      id: "layer_auth_service",
      name: "AuthService.ts",
      folder: "auth",
      nodes: [
        {
          id: "auth_token_const",
          type: "constString",
          position: { x: 80, y: 100 },
          data: {
            type: "constString",
            label: "JWT Secret",
            inputs: [],
            outputs: [{ id: "value", name: "Value", type: "data", dataType: "string" }],
            config: { value: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9" },
          },
        },
        {
          id: "auth_export",
          type: "layerOutputNode",
          position: { x: 380, y: 100 },
          data: {
            type: "layerOutputNode",
            label: "Export JWT Token",
            inputs: [
              { id: "inTrigger", name: "In", type: "trigger" },
              { id: "value", name: "Value", type: "data", dataType: "any", value: "" },
            ],
            outputs: [
              { id: "outTrigger", name: "Out", type: "trigger" },
              { id: "value", name: "Value", type: "data", dataType: "any" },
            ],
            config: { channelName: "userToken" },
          },
        },
      ],
      edges: [
        {
          id: "e_auth_1",
          source: "auth_token_const",
          sourceHandle: "value",
          target: "auth_export",
          targetHandle: "value",
        },
      ],
    },

    // 2. auth/SecurityGuard.ts
    {
      id: "layer_security_guard",
      name: "SecurityGuard.ts",
      folder: "auth",
      nodes: [
        {
          id: "sec_token_import",
          type: "layerInputNode",
          position: { x: 60, y: 80 },
          data: {
            type: "layerInputNode",
            label: "Import Token",
            inputs: [{ id: "inTrigger", name: "In", type: "trigger" }],
            outputs: [
              { id: "value", name: "Value", type: "data", dataType: "any" },
              { id: "outTrigger", name: "Trigger", type: "trigger" },
            ],
            config: { sourceChannel: "[AuthService.ts] userToken", sourceNodeId: "auth_export" },
          },
        },
        {
          id: "sec_compare",
          type: "stringOpNode",
          position: { x: 300, y: 80 },
          data: {
            type: "stringOpNode",
            label: "Verify Token Prefix",
            inputs: [{ id: "text", name: "Text", type: "data", dataType: "string", value: "" }],
            outputs: [{ id: "out", name: "Upper", type: "data", dataType: "string" }],
            config: { op: "upper" },
          },
        },
        {
          id: "sec_export_auth",
          type: "layerOutputNode",
          position: { x: 560, y: 80 },
          data: {
            type: "layerOutputNode",
            label: "Export Auth Status",
            inputs: [
              { id: "inTrigger", name: "In", type: "trigger" },
              { id: "value", name: "Value", type: "data", dataType: "any", value: 1 },
            ],
            outputs: [
              { id: "outTrigger", name: "Out", type: "trigger" },
              { id: "value", name: "Value", type: "data", dataType: "any" },
            ],
            config: { channelName: "isAuthorized" },
          },
        },
      ],
      edges: [
        {
          id: "e_sec_1",
          source: "sec_token_import",
          sourceHandle: "value",
          target: "sec_compare",
          targetHandle: "text",
        },
        {
          id: "e_sec_2",
          source: "sec_compare",
          sourceHandle: "out",
          target: "sec_export_auth",
          targetHandle: "value",
        },
      ],
    },

    // 3. sensors/TelemetryStream.ts
    {
      id: "layer_telemetry_stream",
      name: "TelemetryStream.ts",
      folder: "sensors",
      nodes: [
        {
          id: "telem_battery",
          type: "constNum",
          position: { x: 80, y: 60 },
          data: {
            type: "constNum",
            label: "Battery %",
            inputs: [],
            outputs: [{ id: "value", name: "Value", type: "data", dataType: "number" }],
            config: { value: 78 },
          },
        },
        {
          id: "telem_battery_exp",
          type: "layerOutputNode",
          position: { x: 340, y: 60 },
          data: {
            type: "layerOutputNode",
            label: "Export Battery",
            inputs: [
              { id: "inTrigger", name: "In", type: "trigger" },
              { id: "value", name: "Value", type: "data", dataType: "any", value: 78 },
            ],
            outputs: [
              { id: "outTrigger", name: "Out", type: "trigger" },
              { id: "value", name: "Value", type: "data", dataType: "any" },
            ],
            config: { channelName: "batteryLevel" },
          },
        },
        {
          id: "telem_temp",
          type: "constNum",
          position: { x: 80, y: 220 },
          data: {
            type: "constNum",
            label: "Core Temp (°C)",
            inputs: [],
            outputs: [{ id: "value", name: "Value", type: "data", dataType: "number" }],
            config: { value: 42.6 },
          },
        },
        {
          id: "telem_temp_exp",
          type: "layerOutputNode",
          position: { x: 340, y: 220 },
          data: {
            type: "layerOutputNode",
            label: "Export Temp",
            inputs: [
              { id: "inTrigger", name: "In", type: "trigger" },
              { id: "value", name: "Value", type: "data", dataType: "any", value: 42.6 },
            ],
            outputs: [
              { id: "outTrigger", name: "Out", type: "trigger" },
              { id: "value", name: "Value", type: "data", dataType: "any" },
            ],
            config: { channelName: "tempCelsius" },
          },
        },
      ],
      edges: [
        {
          id: "e_telem_1",
          source: "telem_battery",
          sourceHandle: "value",
          target: "telem_battery_exp",
          targetHandle: "value",
        },
        {
          id: "e_telem_2",
          source: "telem_temp",
          sourceHandle: "value",
          target: "telem_temp_exp",
          targetHandle: "value",
        },
      ],
    },

    // 4. sensors/SignalFilter.ts
    {
      id: "layer_signal_filter",
      name: "SignalFilter.ts",
      folder: "sensors",
      nodes: [
        {
          id: "filt_temp_in",
          type: "layerInputNode",
          position: { x: 60, y: 100 },
          data: {
            type: "layerInputNode",
            label: "Import Raw Temp",
            inputs: [{ id: "inTrigger", name: "In", type: "trigger" }],
            outputs: [
              { id: "value", name: "Value", type: "data", dataType: "any" },
              { id: "outTrigger", name: "Trigger", type: "trigger" },
            ],
            config: { sourceChannel: "[TelemetryStream.ts] tempCelsius", sourceNodeId: "telem_temp_exp" },
          },
        },
        {
          id: "filt_clamp",
          type: "clampNode",
          position: { x: 280, y: 100 },
          data: {
            type: "clampNode",
            label: "Thermal Clamp",
            inputs: [
              { id: "value", name: "Value", type: "data", dataType: "number", value: 0 },
              { id: "min", name: "Min", type: "data", dataType: "number", value: 0 },
              { id: "max", name: "Max", type: "data", dataType: "number", value: 85 },
            ],
            outputs: [{ id: "out", name: "Out", type: "data", dataType: "number" }],
          },
        },
        {
          id: "filt_export",
          type: "layerOutputNode",
          position: { x: 540, y: 100 },
          data: {
            type: "layerOutputNode",
            label: "Export Clean Temp",
            inputs: [
              { id: "inTrigger", name: "In", type: "trigger" },
              { id: "value", name: "Value", type: "data", dataType: "any", value: 0 },
            ],
            outputs: [
              { id: "outTrigger", name: "Out", type: "trigger" },
              { id: "value", name: "Value", type: "data", dataType: "any" },
            ],
            config: { channelName: "cleanTemp" },
          },
        },
      ],
      edges: [
        {
          id: "e_filt_1",
          source: "filt_temp_in",
          sourceHandle: "value",
          target: "filt_clamp",
          targetHandle: "value",
        },
        {
          id: "e_filt_2",
          source: "filt_clamp",
          sourceHandle: "out",
          target: "filt_export",
          targetHandle: "value",
        },
      ],
    },

];
