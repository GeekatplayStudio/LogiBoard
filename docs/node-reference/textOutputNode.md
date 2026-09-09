# Text Output (`textOutputNode`)

Category: Outputs

## Intended behavior

Displays any incoming data value as scrollable, resizable text.

## Inputs

| ID | Label | Type | Unwired default |
| --- | --- | --- | --- |
| `inTrigger` | In | trigger | undefined |
| `value` | Value | any | "" |

## Outputs

| ID | Label | Type | Default |
| --- | --- | --- | --- |
| `outTrigger` | Out | trigger | undefined |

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
    "value": ""
  }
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

[src/lib/execution-helpers.ts:263](../../src/lib/execution-helpers.ts#L263)

```typescript
case "textOutputNode":
      outputs.value = inputs.value;
      break;
```

[src/lib/execution-helpers.ts:388](../../src/lib/execution-helpers.ts#L388)

```typescript
if (type === "textOutputNode") {
    nextTriggerPort = "outTrigger";
  }
```

## Implementation references

- [src/lib/execution-helpers.ts:263](../../src/lib/execution-helpers.ts#L263)
- [backend/engine/active.py:192](../../backend/engine/active.py#L192)

## Verification limits

- Default passive probe is an observation, not proof of all configurations, trigger behavior, or correctness. See ../NODE_RUNTIME_AUDIT.md and ../AUDIT_VALIDATION.md for test evidence.
- Trigger inputs schedule actions; passive evaluation alone does not execute those actions. Wire a trigger source and test the full chain.

Source fingerprint: `7e9d192bd3a559a7c50253919867601ef02c311d61e859f7afb4cadcfa508430`. Rebuild with `npm run docs:index`.
