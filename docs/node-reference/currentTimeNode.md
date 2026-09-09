# Current Time (`currentTimeNode`)

Category: Inputs

## Intended behavior

Outputs the current time as epoch milliseconds plus a human-readable clock string.

## Inputs

| ID | Label | Type | Unwired default |
| --- | --- | --- | --- |
| — | None | — | — |

## Outputs

| ID | Label | Type | Default |
| --- | --- | --- | --- |
| `epoch` | Epoch (ms) | number | undefined |
| `formatted` | Formatted | string | undefined |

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
    "epoch": "<dynamic number>",
    "formatted": "<dynamic string>"
  }
}
```

## Observed backend behavior

Offline production passive computation with the same declared defaults; no device or model service is invoked.

```json
{
  "kind": "passive-default-probe",
  "outputs": {
    "epoch": "<dynamic value>",
    "formatted": "<dynamic value>"
  }
}
```

## Current frontend implementation

Extracted production branches; helper calls and project execution context are defined in the referenced modules.

[src/lib/extra-node-compute.ts:39](../../src/lib/extra-node-compute.ts#L39)

```typescript
currentTimeNode: () => {
    const epoch = Date.now();
    return { epoch, formatted: new Date(epoch).toLocaleTimeString() };
  }
```

## Implementation references

- [src/lib/extra-node-compute.ts:39](../../src/lib/extra-node-compute.ts#L39)
- [backend/engine/extra.py:152](../../backend/engine/extra.py#L152)

## Verification limits

- Default passive probe is an observation, not proof of all configurations, trigger behavior, or correctness. See ../NODE_RUNTIME_AUDIT.md and ../AUDIT_VALIDATION.md for test evidence.

Source fingerprint: `7e9d192bd3a559a7c50253919867601ef02c311d61e859f7afb4cadcfa508430`. Rebuild with `npm run docs:index`.
