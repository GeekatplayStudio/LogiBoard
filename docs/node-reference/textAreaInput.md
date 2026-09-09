# Multiline Text (`textAreaInput`)

Category: Inputs

## Intended behavior

Outputs a multi-line text value typed into a resizable text area.

## Inputs

| ID | Label | Type | Unwired default |
| --- | --- | --- | --- |
| — | None | — | — |

## Outputs

| ID | Label | Type | Default |
| --- | --- | --- | --- |
| `value` | Value | string | undefined |

## Configuration defaults

```json
{
  "value": ""
}
```

## Observed frontend behavior

This calls the production passive computation with the declared input/config defaults. Cached state, trigger execution and project wiring are separate.

```json
{
  "kind": "passive-default-probe",
  "outputs": {
    "value": ""
  }
}
```

## Observed backend behavior

Offline production passive computation with the same declared defaults; no device or model service is invoked.

```json
{
  "kind": "passive-default-probe",
  "outputs": {
    "value": ""
  }
}
```

## Current frontend implementation

Extracted production branches; helper calls and project execution context are defined in the referenced modules.

[src/lib/extra-node-compute.ts:37](../../src/lib/extra-node-compute.ts#L37)

```typescript
textAreaInput: (_inputs, config) => ({ value: String(config.value ?? "") })
```

## Implementation references

- [src/lib/extra-node-compute.ts:37](../../src/lib/extra-node-compute.ts#L37)
- [backend/engine/extra.py:151](../../backend/engine/extra.py#L151)

## Verification limits

- Default passive probe is an observation, not proof of all configurations, trigger behavior, or correctness. See ../NODE_RUNTIME_AUDIT.md and ../AUDIT_VALIDATION.md for test evidence.

Source fingerprint: `7e9d192bd3a559a7c50253919867601ef02c311d61e859f7afb4cadcfa508430`. Rebuild with `npm run docs:index`.
