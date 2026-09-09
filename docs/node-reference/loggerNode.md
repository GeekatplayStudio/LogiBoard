# Console Logger (`loggerNode`)

Category: Outputs

## Intended behavior

Logs the input value when the trigger signal is fired.

## Inputs

| ID | Label | Type | Unwired default |
| --- | --- | --- | --- |
| `inTrigger` | Log | trigger | undefined |
| `value` | Value | any | "log me" |

## Outputs

| ID | Label | Type | Default |
| --- | --- | --- | --- |
| `outTrigger` | Out | trigger | undefined |

## Configuration defaults

```json
{
  "logs": []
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

[src/lib/execution-helpers.ts:368](../../src/lib/execution-helpers.ts#L368)

```typescript
if (type === "loggerNode") {
    const valToLog = inputs.value;
    const logStr = `[${new Date().toLocaleTimeString()}] ${
      typeof valToLog === "object" ? JSON.stringify(valToLog) : valToLog
    }`;
    const logs = [...(config.logs ?? []), logStr];
    updatedConfig = { ...config, logs };
    // Mirror the node's own log line into the app terminal so Log nodes are
    // readable without opening each node's panel.
    logEvent("info", "exec", `Log node: ${logStr}`);
    nextTriggerPort = "outTrigger";
  }
```

## Implementation references

- [src/lib/execution-helpers.ts:368](../../src/lib/execution-helpers.ts#L368)
- [backend/engine/active.py:181](../../backend/engine/active.py#L181)

## Verification limits

- Default passive probe is an observation, not proof of all configurations, trigger behavior, or correctness. See ../NODE_RUNTIME_AUDIT.md and ../AUDIT_VALIDATION.md for test evidence.
- Trigger inputs schedule actions; passive evaluation alone does not execute those actions. Wire a trigger source and test the full chain.

Source fingerprint: `7e9d192bd3a559a7c50253919867601ef02c311d61e859f7afb4cadcfa508430`. Rebuild with `npm run docs:index`.
