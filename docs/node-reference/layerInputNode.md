# Layer Import Portal (`layerInputNode`)

Category: Inputs

## Intended behavior

Imports shared data or trigger signals from another dimension workspace.

## Inputs

| ID | Label | Type | Unwired default |
| --- | --- | --- | --- |
| `inTrigger` | In | trigger | undefined |

## Outputs

| ID | Label | Type | Default |
| --- | --- | --- | --- |
| `value` | Value | any | undefined |
| `outTrigger` | Trigger | trigger | undefined |

## Configuration defaults

```json
{
  "sourceLayerId": "",
  "sourceNodeId": "",
  "sourceChannel": ""
}
```

## Observed frontend behavior

This calls the production passive computation with the declared input/config defaults. Cached state, trigger execution and project wiring are separate.

```json
{
  "kind": "passive-default-probe",
  "outputs": {
    "value": 0
  }
}
```

## Observed backend behavior

Offline production passive computation with the same declared defaults; no device or model service is invoked.

```json
{
  "kind": "passive-default-probe",
  "outputs": {
    "value": 0
  }
}
```

## Current frontend implementation

Extracted production branches; helper calls and project execution context are defined in the referenced modules.

[src/lib/execution-helpers.ts:394](../../src/lib/execution-helpers.ts#L394)

```typescript
if (type === "layerInputNode") {
    nextTriggerPort = "outTrigger";
  }
```

[src/lib/extra-node-compute.ts:165](../../src/lib/extra-node-compute.ts#L165)

```typescript
layerInputNode: (_inputs, config) => {
    return { value: Object.hasOwn(config, "lastImportedValue") ? config.lastImportedValue : config.value ?? 0 };
  }
```

## Implementation references

- [src/lib/execution-helpers.ts:394](../../src/lib/execution-helpers.ts#L394)
- [src/lib/extra-node-compute.ts:165](../../src/lib/extra-node-compute.ts#L165)
- [backend/engine/passive.py:39](../../backend/engine/passive.py#L39)
- [backend/engine/extra.py:182](../../backend/engine/extra.py#L182)
- [backend/engine/active.py:63](../../backend/engine/active.py#L63)

## Verification limits

- Default passive probe is an observation, not proof of all configurations, trigger behavior, or correctness. See ../NODE_RUNTIME_AUDIT.md and ../AUDIT_VALIDATION.md for test evidence.
- Trigger inputs schedule actions; passive evaluation alone does not execute those actions. Wire a trigger source and test the full chain.
- Cross-layer resolution requires project context; standalone computation only reflects configured/cache state. See the layer audit and user guide.

Source fingerprint: `7e9d192bd3a559a7c50253919867601ef02c311d61e859f7afb4cadcfa508430`. Rebuild with `npm run docs:index`.
