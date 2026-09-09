# OR Gate (`orGate`)

Category: Logic

## Intended behavior

Logical OR operation. True if at least one input is true.

## Inputs

| ID | Label | Type | Unwired default |
| --- | --- | --- | --- |
| `a` | A | boolean | false |
| `b` | B | boolean | false |
| `enabled` | Enabled | boolean | true |

## Outputs

| ID | Label | Type | Default |
| --- | --- | --- | --- |
| `out` | Out | boolean | undefined |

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
    "out": false
  }
}
```

## Observed backend behavior

Offline production passive computation with the same declared defaults; no device or model service is invoked.

```json
{
  "kind": "passive-default-probe",
  "outputs": {
    "out": false
  }
}
```

## Current frontend implementation

Extracted production branches; helper calls and project execution context are defined in the referenced modules.

[src/lib/execution-helpers.ts:119](../../src/lib/execution-helpers.ts#L119)

```typescript
case "orGate":
      outputs.out = Boolean(inputs.a || inputs.b);
      break;
```

## Implementation references

- [src/lib/execution-helpers.ts:66](../../src/lib/execution-helpers.ts#L66)
- [src/lib/extra-node-compute.ts:44](../../src/lib/extra-node-compute.ts#L44)
- [backend/engine/passive.py:109](../../backend/engine/passive.py#L109)
- [backend/engine/extra.py:153](../../backend/engine/extra.py#L153)

## Verification limits

- Default passive probe is an observation, not proof of all configurations, trigger behavior, or correctness. See ../NODE_RUNTIME_AUDIT.md and ../AUDIT_VALIDATION.md for test evidence.
- Enabled=false uses the runtime bypass mapping; bypass output can differ from the normal declared output type.

Source fingerprint: `7e9d192bd3a559a7c50253919867601ef02c311d61e859f7afb4cadcfa508430`. Rebuild with `npm run docs:index`.
