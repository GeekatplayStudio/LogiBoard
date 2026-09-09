# Constant Boolean (`constBool`)

Category: Inputs

## Intended behavior

Outputs a true/false value.

## Inputs

| ID | Label | Type | Unwired default |
| --- | --- | --- | --- |
| — | None | — | — |

## Outputs

| ID | Label | Type | Default |
| --- | --- | --- | --- |
| `value` | Value | boolean | undefined |

## Configuration defaults

```json
{
  "value": true
}
```

## Observed frontend behavior

This calls the production passive computation with the declared input/config defaults. Cached state, trigger execution and project wiring are separate.

```json
{
  "kind": "passive-default-probe",
  "outputs": {
    "value": true
  }
}
```

## Observed backend behavior

Offline production passive computation with the same declared defaults; no device or model service is invoked.

```json
{
  "kind": "passive-default-probe",
  "outputs": {
    "value": true
  }
}
```

## Current frontend implementation

Extracted production branches; helper calls and project execution context are defined in the referenced modules.

[src/lib/execution-helpers.ts:110](../../src/lib/execution-helpers.ts#L110)

```typescript
case "constBool":
      outputs.value = Boolean(config.value ?? true);
      break;
```

## Implementation references

- [src/lib/execution-helpers.ts:110](../../src/lib/execution-helpers.ts#L110)
- [backend/engine/passive.py:103](../../backend/engine/passive.py#L103)
- [backend/engine/active.py:393](../../backend/engine/active.py#L393)

## Verification limits

- Default passive probe is an observation, not proof of all configurations, trigger behavior, or correctness. See ../NODE_RUNTIME_AUDIT.md and ../AUDIT_VALIDATION.md for test evidence.

Source fingerprint: `7e9d192bd3a559a7c50253919867601ef02c311d61e859f7afb4cadcfa508430`. Rebuild with `npm run docs:index`.
