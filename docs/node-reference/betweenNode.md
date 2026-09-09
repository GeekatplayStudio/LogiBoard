# Between (`betweenNode`)

Category: Math & Compare

## Intended behavior

Pure boolean test: is Value inside Min..Max? (Stateless — unlike the Range node.)

## Inputs

| ID | Label | Type | Unwired default |
| --- | --- | --- | --- |
| `value` | Value | number | 0 |
| `min` | Min | number | 0 |
| `max` | Max | number | 10 |
| `enabled` | Enabled | boolean | true |

## Outputs

| ID | Label | Type | Default |
| --- | --- | --- | --- |
| `out` | In Range | boolean | undefined |

## Configuration defaults

```json
{
  "inclusive": true
}
```

## Observed frontend behavior

This calls the production passive computation with the declared input/config defaults. Cached state, trigger execution and project wiring are separate.

```json
{
  "kind": "passive-default-probe",
  "outputs": {
    "out": true
  }
}
```

## Observed backend behavior

Offline production passive computation with the same declared defaults; no device or model service is invoked.

```json
{
  "kind": "passive-default-probe",
  "outputs": {
    "out": true
  }
}
```

## Current frontend implementation

Extracted production branches; helper calls and project execution context are defined in the referenced modules.

[src/lib/extra-node-compute.ts:73](../../src/lib/extra-node-compute.ts#L73)

```typescript
betweenNode: (inputs, config) => {
    const value = toNum(inputs.value);
    const lo = Math.min(toNum(inputs.min), toNum(inputs.max));
    const hi = Math.max(toNum(inputs.min), toNum(inputs.max));
    const inclusive = config.inclusive ?? true;
    return { out: inclusive ? value >= lo && value <= hi : value > lo && value < hi };
  }
```

## Implementation references

- [src/lib/extra-node-compute.ts:73](../../src/lib/extra-node-compute.ts#L73)
- [backend/engine/extra.py:161](../../backend/engine/extra.py#L161)

## Verification limits

- Default passive probe is an observation, not proof of all configurations, trigger behavior, or correctness. See ../NODE_RUNTIME_AUDIT.md and ../AUDIT_VALIDATION.md for test evidence.
- Enabled=false uses the runtime bypass mapping; bypass output can differ from the normal declared output type.

Source fingerprint: `7e9d192bd3a559a7c50253919867601ef02c311d61e859f7afb4cadcfa508430`. Rebuild with `npm run docs:index`.
