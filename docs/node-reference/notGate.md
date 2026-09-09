# NOT Gate (`notGate`)

Category: Logic

## Intended behavior

Logical NOT operation. Inverts the input boolean value.

## Inputs

| ID | Label | Type | Unwired default |
| --- | --- | --- | --- |
| `a` | A | boolean | false |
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
    "out": true
  }
}
```

## Observed backend behavior

Offline production passive computation with the same declared defaults; no device or model service is invoked.

```json
{
  "kind": "passive-default-probe",
  "outputs": {
    "out": true
  }
}
```

## Current frontend implementation

Extracted production branches; helper calls and project execution context are defined in the referenced modules.

[src/lib/execution-helpers.ts:122](../../src/lib/execution-helpers.ts#L122)

```typescript
case "notGate":
      outputs.out = !inputs.a;
      break;
```

## Implementation references

- [src/lib/execution-helpers.ts:67](../../src/lib/execution-helpers.ts#L67)
- [backend/engine/passive.py:111](../../backend/engine/passive.py#L111)

## Verification limits

- Default passive probe is an observation, not proof of all configurations, trigger behavior, or correctness. See ../NODE_RUNTIME_AUDIT.md and ../AUDIT_VALIDATION.md for test evidence.
- Enabled=false uses the runtime bypass mapping; bypass output can differ from the normal declared output type.

Source fingerprint: `7e9d192bd3a559a7c50253919867601ef02c311d61e859f7afb4cadcfa508430`. Rebuild with `npm run docs:index`.
