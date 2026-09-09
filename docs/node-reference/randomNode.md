# Random Number (`randomNode`)

Category: Math & Compare

## Intended behavior

Generates a random integer value within a given min/max range on trigger.

## Inputs

| ID | Label | Type | Unwired default |
| --- | --- | --- | --- |
| `inTrigger` | Generate | trigger | undefined |
| `min` | Min | number | 0 |
| `max` | Max | number | 100 |

## Outputs

| ID | Label | Type | Default |
| --- | --- | --- | --- |
| `outTrigger` | Out | trigger | undefined |
| `value` | Value | number | undefined |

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
    "value": "<dynamic number>"
  }
}
```

## Observed backend behavior

Offline production passive computation with the same declared defaults; no device or model service is invoked.

```json
{
  "kind": "passive-default-probe",
  "outputs": {
    "value": "<dynamic value>"
  }
}
```

## Current frontend implementation

Extracted production branches; helper calls and project execution context are defined in the referenced modules.

[src/lib/execution-helpers.ts:255](../../src/lib/execution-helpers.ts#L255)

```typescript
case "randomNode": {
      const minVal = Number(inputs.min ?? 0);
      const maxVal = Number(inputs.max ?? 100);
      const min = Math.min(minVal, maxVal);
      const max = Math.max(minVal, maxVal);
      outputs.value = Math.floor(Math.random() * (max - min + 1)) + min;
      break;
    }
```

[src/lib/execution-helpers.ts:385](../../src/lib/execution-helpers.ts#L385)

```typescript
if (type === "randomNode") {
    nextTriggerPort = "outTrigger";
  }
```

## Implementation references

- [src/lib/execution-helpers.ts:255](../../src/lib/execution-helpers.ts#L255)
- [backend/engine/passive.py:222](../../backend/engine/passive.py#L222)
- [backend/engine/active.py:130](../../backend/engine/active.py#L130)

## Verification limits

- Default passive probe is an observation, not proof of all configurations, trigger behavior, or correctness. See ../NODE_RUNTIME_AUDIT.md and ../AUDIT_VALIDATION.md for test evidence.
- Trigger inputs schedule actions; passive evaluation alone does not execute those actions. Wire a trigger source and test the full chain.

Source fingerprint: `7e9d192bd3a559a7c50253919867601ef02c311d61e859f7afb4cadcfa508430`. Rebuild with `npm run docs:index`.
