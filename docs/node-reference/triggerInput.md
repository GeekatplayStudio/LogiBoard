# Manual Trigger (`triggerInput`)

Category: Inputs

## Intended behavior

Manual trigger button to start execution paths.

## Inputs

| ID | Label | Type | Unwired default |
| --- | --- | --- | --- |
| — | None | — | — |

## Outputs

| ID | Label | Type | Default |
| --- | --- | --- | --- |
| `triggerOut` | Trigger | trigger | undefined |

## Configuration defaults

```json
{}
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

## Implementation references



## Verification limits

- Default passive probe is an observation, not proof of all configurations, trigger behavior, or correctness. See ../NODE_RUNTIME_AUDIT.md and ../AUDIT_VALIDATION.md for test evidence.

Source fingerprint: `7e9d192bd3a559a7c50253919867601ef02c311d61e859f7afb4cadcfa508430`. Rebuild with `npm run docs:index`.
