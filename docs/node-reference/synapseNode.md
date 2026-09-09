# Synapse (`synapseNode`)

Category: Neural Network

## Intended behavior

Scales a signal by a synaptic Weight; flip Inhibitory to make the connection subtract instead of add.

## Inputs

| ID | Label | Type | Unwired default |
| --- | --- | --- | --- |
| `in` | Signal | number | 0 |
| `enabled` | Enabled | boolean | true |

## Outputs

| ID | Label | Type | Default |
| --- | --- | --- | --- |
| `out` | Out | number | undefined |

## Configuration defaults

```json
{
  "weight": 1,
  "inhibitory": false
}
```

## Observed frontend behavior

This calls the production passive computation with the declared input/config defaults. Cached state, trigger execution and project wiring are separate.

```json
{
  "kind": "passive-default-probe",
  "outputs": {
    "out": 0
  }
}
```

## Observed backend behavior

Offline production passive computation with the same declared defaults; no device or model service is invoked.

```json
{
  "kind": "passive-default-probe",
  "outputs": {
    "out": 0
  }
}
```

## Current frontend implementation

Extracted production branches; helper calls and project execution context are defined in the referenced modules.

[src/lib/execution-helpers.ts:291](../../src/lib/execution-helpers.ts#L291)

```typescript
case "synapseNode": {
      const weight = Number(config.weight ?? 1);
      const signal = Number(inputs.in ?? 0) * weight;
      outputs.out = config.inhibitory ? -Math.abs(signal) : signal;
      break;
    }
```

## Implementation references

- [src/lib/execution-helpers.ts:80](../../src/lib/execution-helpers.ts#L80)
- [backend/engine/passive.py:263](../../backend/engine/passive.py#L263)

## Verification limits

- Default passive probe is an observation, not proof of all configurations, trigger behavior, or correctness. See ../NODE_RUNTIME_AUDIT.md and ../AUDIT_VALIDATION.md for test evidence.
- Enabled=false uses the runtime bypass mapping; bypass output can differ from the normal declared output type.

Source fingerprint: `7e9d192bd3a559a7c50253919867601ef02c311d61e859f7afb4cadcfa508430`. Rebuild with `npm run docs:index`.
