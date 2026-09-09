# Value List (`valueListNode`)

Category: Outputs

## Intended behavior

Accumulates values, appending the current Value as a new line each time it is triggered.

## Inputs

| ID | Label | Type | Unwired default |
| --- | --- | --- | --- |
| `inTrigger` | Record | trigger | undefined |
| `value` | Value | any | 0 |

## Outputs

| ID | Label | Type | Default |
| --- | --- | --- | --- |
| `outTrigger` | Out | trigger | undefined |
| `list` | List | any | undefined |
| `length` | Length | number | undefined |

## Configuration defaults

```json
{
  "values": []
}
```

## Observed frontend behavior

This calls the production passive computation with the declared input/config defaults. Cached state, trigger execution and project wiring are separate.

```json
{
  "kind": "passive-default-probe",
  "outputs": {
    "list": [],
    "length": 0
  }
}
```

## Observed backend behavior

Offline production passive computation with the same declared defaults; no device or model service is invoked.

```json
{
  "kind": "passive-default-probe",
  "outputs": {
    "list": [],
    "length": 0
  }
}
```

## Current frontend implementation

Extracted production branches; helper calls and project execution context are defined in the referenced modules.

[src/lib/extra-node-compute.ts:143](../../src/lib/extra-node-compute.ts#L143)

```typescript
valueListNode: (_inputs, config) => {
    const values = toList(config.values);
    return { list: values, length: values.length };
  }
```

[src/lib/extra-trigger-ops.ts:67](../../src/lib/extra-trigger-ops.ts#L67)

```typescript
valueListNode: (inputs, config) => ({
    nextTriggerPort: "outTrigger",
    updatedConfig: { ...config, values: [...toList(config.values), inputs.value] },
  })
```

## Implementation references

- [src/lib/extra-node-compute.ts:143](../../src/lib/extra-node-compute.ts#L143)
- [src/lib/extra-trigger-ops.ts:67](../../src/lib/extra-trigger-ops.ts#L67)
- [backend/engine/extra.py:179](../../backend/engine/extra.py#L179)
- [backend/engine/trigger_state.py:40](../../backend/engine/trigger_state.py#L40)

## Verification limits

- Default passive probe is an observation, not proof of all configurations, trigger behavior, or correctness. See ../NODE_RUNTIME_AUDIT.md and ../AUDIT_VALIDATION.md for test evidence.
- Trigger inputs schedule actions; passive evaluation alone does not execute those actions. Wire a trigger source and test the full chain.

Source fingerprint: `7e9d192bd3a559a7c50253919867601ef02c311d61e859f7afb4cadcfa508430`. Rebuild with `npm run docs:index`.
