# Toggle (`toggleNode`)

Category: Logic

## Intended behavior

Flips a stored boolean every time it is triggered (a flip-flop switch).

## Inputs

| ID | Label | Type | Unwired default |
| --- | --- | --- | --- |
| `inTrigger` | Flip | trigger | undefined |
| `resetTrigger` | Reset | trigger | undefined |

## Outputs

| ID | Label | Type | Default |
| --- | --- | --- | --- |
| `outTrigger` | Out | trigger | undefined |
| `state` | State | boolean | undefined |

## Configuration defaults

```json
{
  "state": false
}
```

## Observed frontend behavior

This calls the production passive computation with the declared input/config defaults. Cached state, trigger execution and project wiring are separate.

```json
{
  "kind": "passive-default-probe",
  "outputs": {
    "state": false
  }
}
```

## Observed backend behavior

Offline production passive computation with the same declared defaults; no device or model service is invoked.

```json
{
  "kind": "passive-default-probe",
  "outputs": {
    "state": false
  }
}
```

## Current frontend implementation

Extracted production branches; helper calls and project execution context are defined in the referenced modules.

[src/lib/extra-node-compute.ts:48](../../src/lib/extra-node-compute.ts#L48)

```typescript
toggleNode: (_inputs, config) => ({ state: Boolean(config.state) })
```

[src/lib/extra-trigger-ops.ts:25](../../src/lib/extra-trigger-ops.ts#L25)

```typescript
toggleNode: (_inputs, config, port) => ({
    nextTriggerPort: "outTrigger",
    updatedConfig: { ...config, state: port === "resetTrigger" ? false : !config.state },
  })
```

## Implementation references

- [src/lib/extra-node-compute.ts:48](../../src/lib/extra-node-compute.ts#L48)
- [src/lib/extra-trigger-ops.ts:25](../../src/lib/extra-trigger-ops.ts#L25)
- [backend/engine/extra.py:156](../../backend/engine/extra.py#L156)
- [backend/engine/trigger_state.py:37](../../backend/engine/trigger_state.py#L37)

## Verification limits

- Default passive probe is an observation, not proof of all configurations, trigger behavior, or correctness. See ../NODE_RUNTIME_AUDIT.md and ../AUDIT_VALIDATION.md for test evidence.
- Trigger inputs schedule actions; passive evaluation alone does not execute those actions. Wire a trigger source and test the full chain.

Source fingerprint: `7e9d192bd3a559a7c50253919867601ef02c311d61e859f7afb4cadcfa508430`. Rebuild with `npm run docs:index`.
