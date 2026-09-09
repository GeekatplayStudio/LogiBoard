# To Number (`toNumberNode`)

Category: Data & Text

## Intended behavior

Converts any value to a number (non-numeric values become 0).

## Inputs

| ID | Label | Type | Unwired default |
| --- | --- | --- | --- |
| `value` | Value | any | "0" |
| `enabled` | Enabled | boolean | true |

## Outputs

| ID | Label | Type | Default |
| --- | --- | --- | --- |
| `out` | Out | number | undefined |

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

[src/lib/extra-node-compute.ts:128](../../src/lib/extra-node-compute.ts#L128)

```typescript
toNumberNode: (inputs) => ({ out: toNum(inputs.value) })
```

## Implementation references

- [src/lib/extra-node-compute.ts:128](../../src/lib/extra-node-compute.ts#L128)
- [backend/engine/extra.py:175](../../backend/engine/extra.py#L175)

## Verification limits

- Default passive probe is an observation, not proof of all configurations, trigger behavior, or correctness. See ../NODE_RUNTIME_AUDIT.md and ../AUDIT_VALIDATION.md for test evidence.
- Enabled=false uses the runtime bypass mapping; bypass output can differ from the normal declared output type.

Source fingerprint: `7e9d192bd3a559a7c50253919867601ef02c311d61e859f7afb4cadcfa508430`. Rebuild with `npm run docs:index`.
