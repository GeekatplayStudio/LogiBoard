# Clamp (`clampNode`)

Category: Math & Compare

## Intended behavior

Constrains a value so it never leaves the Min..Max window.

## Inputs

| ID | Label | Type | Unwired default |
| --- | --- | --- | --- |
| `value` | Value | number | 0 |
| `min` | Min | number | 0 |
| `max` | Max | number | 1 |
| `enabled` | Enabled | boolean | true |

## Outputs

| ID | Label | Type | Default |
| --- | --- | --- | --- |
| `out` | Result | number | undefined |

## Configuration defaults

```json
{}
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

[src/lib/extra-node-compute.ts:51](../../src/lib/extra-node-compute.ts#L51)

```typescript
clampNode: (inputs) => {
    const lo = Math.min(toNum(inputs.min), toNum(inputs.max));
    const hi = Math.max(toNum(inputs.min), toNum(inputs.max));
    return { out: Math.min(Math.max(toNum(inputs.value), lo), hi) };
  }
```

## Implementation references

- [src/lib/extra-node-compute.ts:51](../../src/lib/extra-node-compute.ts#L51)
- [backend/engine/extra.py:158](../../backend/engine/extra.py#L158)

## Verification limits

- Default passive probe is an observation, not proof of all configurations, trigger behavior, or correctness. See ../NODE_RUNTIME_AUDIT.md and ../AUDIT_VALIDATION.md for test evidence.
- Enabled=false uses the runtime bypass mapping; bypass output can differ from the normal declared output type.

Source fingerprint: `7e9d192bd3a559a7c50253919867601ef02c311d61e859f7afb4cadcfa508430`. Rebuild with `npm run docs:index`.
