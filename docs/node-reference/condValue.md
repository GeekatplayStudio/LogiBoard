# Conditional Value (`condValue`)

Category: Control Flow

## Intended behavior

Returns True Value if condition is met, else False Value.

## Inputs

| ID | Label | Type | Unwired default |
| --- | --- | --- | --- |
| `condition` | Condition | boolean | true |
| `trueVal` | True Val | any | 10 |
| `falseVal` | False Val | any | 0 |

## Outputs

| ID | Label | Type | Default |
| --- | --- | --- | --- |
| `out` | Out | any | undefined |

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
    "out": 10
  }
}
```

## Observed backend behavior

Offline production passive computation with the same declared defaults; no device or model service is invoked.

```json
{
  "kind": "passive-default-probe",
  "outputs": {
    "out": 10
  }
}
```

## Current frontend implementation

Extracted production branches; helper calls and project execution context are defined in the referenced modules.

[src/lib/execution-helpers.ts:134](../../src/lib/execution-helpers.ts#L134)

```typescript
case "condValue":
      outputs.out = inputs.condition ? inputs.trueVal : inputs.falseVal;
      break;
```

## Implementation references

- [src/lib/execution-helpers.ts:134](../../src/lib/execution-helpers.ts#L134)
- [backend/engine/passive.py:119](../../backend/engine/passive.py#L119)

## Verification limits

- Default passive probe is an observation, not proof of all configurations, trigger behavior, or correctness. See ../NODE_RUNTIME_AUDIT.md and ../AUDIT_VALIDATION.md for test evidence.

Source fingerprint: `7e9d192bd3a559a7c50253919867601ef02c311d61e859f7afb4cadcfa508430`. Rebuild with `npm run docs:index`.
