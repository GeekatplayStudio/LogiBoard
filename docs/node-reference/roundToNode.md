# Round To (`roundToNode`)

Category: Math & Compare

## Intended behavior

Rounds a value to a configured number of decimal places.

## Inputs

| ID | Label | Type | Unwired default |
| --- | --- | --- | --- |
| `value` | Value | number | 0 |
| `enabled` | Enabled | boolean | true |

## Outputs

| ID | Label | Type | Default |
| --- | --- | --- | --- |
| `out` | Result | number | undefined |

## Configuration defaults

```json
{
  "decimals": 2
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

[src/lib/extra-node-compute.ts:81](../../src/lib/extra-node-compute.ts#L81)

```typescript
roundToNode: (inputs, config) => ({ out: roundTo(toNum(inputs.value), toNum(config.decimals, 2)) })
```

## Implementation references

- [src/lib/extra-node-compute.ts:81](../../src/lib/extra-node-compute.ts#L81)
- [backend/engine/extra.py:162](../../backend/engine/extra.py#L162)

## Verification limits

- Default passive probe is an observation, not proof of all configurations, trigger behavior, or correctness. See ../NODE_RUNTIME_AUDIT.md and ../AUDIT_VALIDATION.md for test evidence.
- Enabled=false uses the runtime bypass mapping; bypass output can differ from the normal declared output type.

Source fingerprint: `7e9d192bd3a559a7c50253919867601ef02c311d61e859f7afb4cadcfa508430`. Rebuild with `npm run docs:index`.
