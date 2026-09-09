# Layer Export Portal (`layerOutputNode`)

Category: Outputs

## Intended behavior

Exports data or trigger signals from this dimension to be imported by other layers.

## Inputs

| ID | Label | Type | Unwired default |
| --- | --- | --- | --- |
| `inTrigger` | In | trigger | undefined |
| `value` | Value | any | 0 |

## Outputs

| ID | Label | Type | Default |
| --- | --- | --- | --- |
| `outTrigger` | Out | trigger | undefined |
| `value` | Value | any | undefined |

## Configuration defaults

```json
{
  "channelName": "sharedOutput"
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

[src/lib/execution-helpers.ts:391](../../src/lib/execution-helpers.ts#L391)

```typescript
if (type === "layerOutputNode") {
    nextTriggerPort = "outTrigger";
  }
```

[src/lib/extra-node-compute.ts:161](../../src/lib/extra-node-compute.ts#L161)

```typescript
layerOutputNode: (inputs) => {
    return { value: inputs.value };
  }
```

## Implementation references

- [src/lib/execution-helpers.ts:391](../../src/lib/execution-helpers.ts#L391)
- [src/lib/extra-node-compute.ts:161](../../src/lib/extra-node-compute.ts#L161)
- [backend/engine/extra.py:181](../../backend/engine/extra.py#L181)

## Verification limits

- Default passive probe is an observation, not proof of all configurations, trigger behavior, or correctness. See ../NODE_RUNTIME_AUDIT.md and ../AUDIT_VALIDATION.md for test evidence.
- Trigger inputs schedule actions; passive evaluation alone does not execute those actions. Wire a trigger source and test the full chain.
- Cross-layer resolution requires project context; standalone computation only reflects configured/cache state. See the layer audit and user guide.

Source fingerprint: `7e9d192bd3a559a7c50253919867601ef02c311d61e859f7afb4cadcfa508430`. Rebuild with `npm run docs:index`.
