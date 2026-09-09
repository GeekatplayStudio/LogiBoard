# Constant Number (`constNum`)

Category: Inputs

## Intended behavior

Outputs a constant numerical value.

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
  "value": 5
}
```

## Observed frontend behavior

This calls the production passive computation with the declared input/config defaults. Cached state, trigger execution and project wiring are separate.

```json
{
  "kind": "passive-default-probe",
  "outputs": {
    "value": 5
  }
}
```

## Observed backend behavior

Offline production passive computation with the same declared defaults; no device or model service is invoked.

```json
{
  "kind": "passive-default-probe",
  "outputs": {
    "value": 5
  }
}
```

## Current frontend implementation

Extracted production branches; helper calls and project execution context are defined in the referenced modules.

[src/lib/execution-helpers.ts:107](../../src/lib/execution-helpers.ts#L107)

```typescript
case "constNum":
      outputs.value = Number(config.value ?? 0);
      break;
```

## Implementation references

- [src/lib/execution-helpers.ts:107](../../src/lib/execution-helpers.ts#L107)
- [backend/engine/passive.py:101](../../backend/engine/passive.py#L101)

## Verification limits

- Default passive probe is an observation, not proof of all configurations, trigger behavior, or correctness. See ../NODE_RUNTIME_AUDIT.md and ../AUDIT_VALIDATION.md for test evidence.

Source fingerprint: `7e9d192bd3a559a7c50253919867601ef02c311d61e859f7afb4cadcfa508430`. Rebuild with `npm run docs:index`.
