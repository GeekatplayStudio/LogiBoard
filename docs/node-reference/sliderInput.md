# Slider (`sliderInput`)

Category: Inputs

## Intended behavior

Outputs a number chosen with a slider, bounded by a configurable min/max/step.

## Inputs

| ID | Label | Type | Unwired default |
| --- | --- | --- | --- |
| — | None | — | — |

## Outputs

| ID | Label | Type | Default |
| --- | --- | --- | --- |
| `value` | Value | number | undefined |

## Configuration defaults

```json
{
  "value": 50,
  "min": 0,
  "max": 100,
  "step": 1
}
```

## Observed frontend behavior

This calls the production passive computation with the declared input/config defaults. Cached state, trigger execution and project wiring are separate.

```json
{
  "kind": "passive-default-probe",
  "outputs": {
    "value": 50
  }
}
```

## Observed backend behavior

Offline production passive computation with the same declared defaults; no device or model service is invoked.

```json
{
  "kind": "passive-default-probe",
  "outputs": {
    "value": 50
  }
}
```

## Current frontend implementation

Extracted production branches; helper calls and project execution context are defined in the referenced modules.

[src/lib/extra-node-compute.ts:31](../../src/lib/extra-node-compute.ts#L31)

```typescript
sliderInput: (_inputs, config) => {
    const lo = toNum(config.min, 0);
    const hi = toNum(config.max, 100);
    return { value: Math.min(Math.max(toNum(config.value), Math.min(lo, hi)), Math.max(lo, hi)) };
  }
```

## Implementation references

- [src/lib/extra-node-compute.ts:31](../../src/lib/extra-node-compute.ts#L31)
- [backend/engine/extra.py:150](../../backend/engine/extra.py#L150)

## Verification limits

- Default passive probe is an observation, not proof of all configurations, trigger behavior, or correctness. See ../NODE_RUNTIME_AUDIT.md and ../AUDIT_VALIDATION.md for test evidence.

Source fingerprint: `7e9d192bd3a559a7c50253919867601ef02c311d61e859f7afb4cadcfa508430`. Rebuild with `npm run docs:index`.
