# JSON Stringify (`jsonStringifyNode`)

Category: Data & Text

## Intended behavior

Serializes any incoming value to a JSON string, optionally pretty-printed.

## Inputs

| ID | Label | Type | Unwired default |
| --- | --- | --- | --- |
| `value` | Value | any | null |
| `enabled` | Enabled | boolean | true |

## Outputs

| ID | Label | Type | Default |
| --- | --- | --- | --- |
| `out` | Out | string | undefined |

## Configuration defaults

```json
{
  "pretty": false
}
```

## Observed frontend behavior

This calls the production passive computation with the declared input/config defaults. Cached state, trigger execution and project wiring are separate.

```json
{
  "kind": "passive-default-probe",
  "outputs": {
    "out": "null"
  }
}
```

## Observed backend behavior

Offline production passive computation with the same declared defaults; no device or model service is invoked.

```json
{
  "kind": "passive-default-probe",
  "outputs": {
    "out": "null"
  }
}
```

## Current frontend implementation

Extracted production branches; helper calls and project execution context are defined in the referenced modules.

[src/lib/extra-node-compute.ts:124](../../src/lib/extra-node-compute.ts#L124)

```typescript
jsonStringifyNode: (inputs, config) => ({
    out: JSON.stringify(inputs.value ?? null, null, config.pretty ? 2 : 0),
  })
```

## Implementation references

- [src/lib/extra-node-compute.ts:124](../../src/lib/extra-node-compute.ts#L124)
- [backend/engine/extra.py:174](../../backend/engine/extra.py#L174)

## Verification limits

- Default passive probe is an observation, not proof of all configurations, trigger behavior, or correctness. See ../NODE_RUNTIME_AUDIT.md and ../AUDIT_VALIDATION.md for test evidence.
- Enabled=false uses the runtime bypass mapping; bypass output can differ from the normal declared output type.

Source fingerprint: `7e9d192bd3a559a7c50253919867601ef02c311d61e859f7afb4cadcfa508430`. Rebuild with `npm run docs:index`.
