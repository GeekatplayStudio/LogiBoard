# Regex Match (`regexMatchNode`)

Category: Data & Text

## Intended behavior

Tests text against a regular expression, returning whether it matched and the first match.

## Inputs

| ID | Label | Type | Unwired default |
| --- | --- | --- | --- |
| `text` | Text | string | "" |
| `pattern` | Pattern | string | "\\d+" |
| `enabled` | Enabled | boolean | true |

## Outputs

| ID | Label | Type | Default |
| --- | --- | --- | --- |
| `matched` | Matched | boolean | undefined |
| `match` | First Match | string | undefined |

## Configuration defaults

```json
{
  "ignoreCase": false
}
```

## Observed frontend behavior

This calls the production passive computation with the declared input/config defaults. Cached state, trigger execution and project wiring are separate.

```json
{
  "kind": "passive-default-probe",
  "outputs": {
    "matched": false,
    "match": ""
  }
}
```

## Observed backend behavior

Offline production passive computation with the same declared defaults; no device or model service is invoked.

```json
{
  "kind": "passive-default-probe",
  "outputs": {
    "matched": false,
    "match": ""
  }
}
```

## Current frontend implementation

Extracted production branches; helper calls and project execution context are defined in the referenced modules.

[src/lib/extra-node-compute.ts:132](../../src/lib/extra-node-compute.ts#L132)

```typescript
regexMatchNode: (inputs, config) => {
    try {
      const re = new RegExp(String(inputs.pattern ?? ""), config.ignoreCase ? "i" : "");
      const m = re.exec(toStr(inputs.text));
      return { matched: m !== null, match: m ? m[0] : "" };
    } catch {
      // An invalid pattern is a user typo mid-edit, not a graph failure.
      return { matched: false, match: "" };
    }
  }
```

## Implementation references

- [src/lib/extra-node-compute.ts:132](../../src/lib/extra-node-compute.ts#L132)
- [backend/engine/extra.py:178](../../backend/engine/extra.py#L178)

## Verification limits

- Default passive probe is an observation, not proof of all configurations, trigger behavior, or correctness. See ../NODE_RUNTIME_AUDIT.md and ../AUDIT_VALIDATION.md for test evidence.
- Enabled=false uses the runtime bypass mapping; bypass output can differ from the normal declared output type.

Source fingerprint: `7e9d192bd3a559a7c50253919867601ef02c311d61e859f7afb4cadcfa508430`. Rebuild with `npm run docs:index`.
