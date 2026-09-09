import { ROBOTICS_INPUT_LAYERS } from "./robotics-input-layers";
import { ROBOTICS_PROCESSING_LAYERS } from "./robotics-processing-layers";
import { ROBOTICS_OUTPUT_LAYERS } from "./robotics-output-layers";
import { Layer, Hub } from "@/components/node-editor/store/types";

/**
 * 12-Module Autonomous Robotics Cloud Hub Sample Project
 * Demonstrates multi-folder component architecture and true 3D spatial inter-module data sharing.
 */
export const SAMPLE_ROBOTICS_PROJECT: {
  version: number;
  activeHubId: string;
  hubs: Hub[];
  activeLayerId: string;
  layers: Layer[];
} = {
  version: 2,
  activeHubId: "hub_robotics",
  activeLayerId: "layer_auth_service",
  hubs: [
    {
      id: "hub_robotics",
      name: "Autonomous Robotics Hub",
      activeLayerId: "layer_auth_service",
      layers: [], // Populated below
    },
  ],
  layers: [
    ...ROBOTICS_INPUT_LAYERS,
    ...ROBOTICS_PROCESSING_LAYERS,
    ...ROBOTICS_OUTPUT_LAYERS,
  ],
};

// Sync hubs array with layers list
SAMPLE_ROBOTICS_PROJECT.hubs[0].layers = SAMPLE_ROBOTICS_PROJECT.layers;
