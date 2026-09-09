# If / Else Trigger (`ifElseTrigger`)

Category: Control Flow

## Intended behavior

Checks Condition (true/false, an expression like a > b, or a wired boolean) and fires If or Else.

## Inputs

| ID | Label | Type | Unwired default |
| --- | --- | --- | --- |
| `inTrigger` | Check | trigger | undefined |
| `condition` | Condition | any | "true" |

## Outputs

| ID | Label | Type | Default |
| --- | --- | --- | --- |
| `onTrue` | If | trigger | undefined |
| `onFalse` | Else | trigger | undefined |

## Configuration defaults

```json
{}
```

## Observed frontend behavior

This calls the production passive computation with the declared input/config defaults. Cached state, trigger execution and project wiring are separate.

```json
{
  "kind": "passive-default-probe",
  "outputs": {}
}
```

## Observed backend behavior

Offline production passive computation with the same declared defaults; no device or model service is invoked.

```json
{
  "kind": "passive-default-probe",
  "outputs": {}
}
```

## Current frontend implementation

Extracted production branches; helper calls and project execution context are defined in the referenced modules.

[src/lib/execution-helpers.ts:397](../../src/lib/execution-helpers.ts#L397)

```typescript
if (type === "ifElseTrigger") {
    nextTriggerPort = resolveConditionFlag(inputs.condition) ? "onTrue" : "onFalse";
  }
```

## Implementation references

- [src/lib/execution-helpers.ts:397](../../src/lib/execution-helpers.ts#L397)
- [backend/engine/active.py:290](../../backend/engine/active.py#L290)

## Verification limits

- Default passive probe is an observation, not proof of all configurations, trigger behavior, or correctness. See ../NODE_RUNTIME_AUDIT.md and ../AUDIT_VALIDATION.md for test evidence.
- Trigger inputs schedule actions; passive evaluation alone does not execute those actions. Wire a trigger source and test the full chain.

Source fingerprint: `7e9d192bd3a559a7c50253919867601ef02c311d61e859f7afb4cadcfa508430`. Rebuild with `npm run docs:index`.
