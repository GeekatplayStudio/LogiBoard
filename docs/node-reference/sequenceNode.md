# Sequence (`sequenceNode`)

Category: Control Flow

## Intended behavior

Fires Out 1, Out 2 then Out 3 in turn — one output per incoming trigger, cycling round.

## Inputs

| ID | Label | Type | Unwired default |
| --- | --- | --- | --- |
| `inTrigger` | In | trigger | undefined |
| `resetTrigger` | Reset | trigger | undefined |

## Outputs

| ID | Label | Type | Default |
| --- | --- | --- | --- |
| `out1` | Out 1 | trigger | undefined |
| `out2` | Out 2 | trigger | undefined |
| `out3` | Out 3 | trigger | undefined |

## Configuration defaults

```json
{
  "step": 0
}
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

[src/lib/extra-trigger-ops.ts:56](../../src/lib/extra-trigger-ops.ts#L56)

```typescript
sequenceNode: (_inputs, config, port) => {
    if (port === "resetTrigger") {
      return { nextTriggerPort: null, updatedConfig: { ...config, step: 0 } };
    }
    const step = Math.max(0, Math.trunc(Number(config.step) || 0));
    return {
      nextTriggerPort: SEQUENCE_PORTS[step % SEQUENCE_PORTS.length],
      updatedConfig: { ...config, step: (step + 1) % SEQUENCE_PORTS.length },
    };
  }
```

## Implementation references

- [src/lib/extra-trigger-ops.ts:56](../../src/lib/extra-trigger-ops.ts#L56)
- [backend/engine/trigger_state.py:43](../../backend/engine/trigger_state.py#L43)

## Verification limits

- Default passive probe is an observation, not proof of all configurations, trigger behavior, or correctness. See ../NODE_RUNTIME_AUDIT.md and ../AUDIT_VALIDATION.md for test evidence.
- Trigger inputs schedule actions; passive evaluation alone does not execute those actions. Wire a trigger source and test the full chain.

Source fingerprint: `7e9d192bd3a559a7c50253919867601ef02c311d61e859f7afb4cadcfa508430`. Rebuild with `npm run docs:index`.
