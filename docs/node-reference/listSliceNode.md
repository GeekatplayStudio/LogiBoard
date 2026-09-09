# List Slice (`listSliceNode`)

Category: Lists

## Intended behavior

Takes the sub-list between Start and End (negative indexes count from the end).

## Inputs

| ID | Label | Type | Unwired default |
| --- | --- | --- | --- |
| `list` | List | any | [] |
| `start` | Start | number | 0 |
| `end` | End | number | 2 |
| `enabled` | Enabled | boolean | true |

## Outputs

| ID | Label | Type | Default |
| --- | --- | --- | --- |
| `out` | Slice | any | undefined |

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
    "out": []
  }
}
```

## Observed backend behavior

Offline production passive computation with the same declared defaults; no device or model service is invoked.

```json
{
  "kind": "passive-default-probe",
  "outputs": {
    "out": []
  }
}
```

## Current frontend implementation

Extracted production branches; helper calls and project execution context are defined in the referenced modules.

[src/lib/list-node-compute.ts:92](../../src/lib/list-node-compute.ts#L92)

```typescript
listSliceNode: (inputs) => {
    const list = toList(inputs.list);
    return { out: list.slice(Math.trunc(toNum(inputs.start)), Math.trunc(toNum(inputs.end))) };
  }
```

## Implementation references

- [src/lib/list-node-compute.ts:92](../../src/lib/list-node-compute.ts#L92)
- [backend/engine/lists.py:148](../../backend/engine/lists.py#L148)

## Verification limits

- Default passive probe is an observation, not proof of all configurations, trigger behavior, or correctness. See ../NODE_RUNTIME_AUDIT.md and ../AUDIT_VALIDATION.md for test evidence.
- Enabled=false uses the runtime bypass mapping; bypass output can differ from the normal declared output type.

Source fingerprint: `7e9d192bd3a559a7c50253919867601ef02c311d61e859f7afb4cadcfa508430`. Rebuild with `npm run docs:index`.
