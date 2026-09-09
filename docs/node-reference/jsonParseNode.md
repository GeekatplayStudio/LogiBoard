# JSON Parse (`jsonParseNode`)

Category: Data & Text

## Intended behavior

Parses a JSON string into data. Valid reports whether the text parsed cleanly.

## Inputs

| ID | Label | Type | Unwired default |
| --- | --- | --- | --- |
| `text` | Text | string | "{}" |
| `enabled` | Enabled | boolean | true |

## Outputs

| ID | Label | Type | Default |
| --- | --- | --- | --- |
| `out` | Data | any | undefined |
| `valid` | Valid | boolean | undefined |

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
    "out": {},
    "valid": true
  }
}
```

## Observed backend behavior

Offline production passive computation with the same declared defaults; no device or model service is invoked.

```json
{
  "kind": "passive-default-probe",
  "outputs": {
    "out": {},
    "valid": true
  }
}
```

## Current frontend implementation

Extracted production branches; helper calls and project execution context are defined in the referenced modules.

[src/lib/extra-node-compute.ts:116](../../src/lib/extra-node-compute.ts#L116)

```typescript
jsonParseNode: (inputs) => {
    try {
      return { out: JSON.parse(toStr(inputs.text)), valid: true };
    } catch {
      return { out: null, valid: false };
    }
  }
```

## Implementation references

- [src/lib/extra-node-compute.ts:116](../../src/lib/extra-node-compute.ts#L116)
- [backend/engine/extra.py:173](../../backend/engine/extra.py#L173)

## Verification limits

- Default passive probe is an observation, not proof of all configurations, trigger behavior, or correctness. See ../NODE_RUNTIME_AUDIT.md and ../AUDIT_VALIDATION.md for test evidence.
- Enabled=false uses the runtime bypass mapping; bypass output can differ from the normal declared output type.

Source fingerprint: `7e9d192bd3a559a7c50253919867601ef02c311d61e859f7afb4cadcfa508430`. Rebuild with `npm run docs:index`.
