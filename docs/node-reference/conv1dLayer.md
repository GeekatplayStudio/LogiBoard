# Conv1D Layer (`conv1dLayer`)

Category: AI Model

## Intended behavior

Sliding-window convolution: each Filter's small kernel slides across the input, so every output only connects to a local neighborhood — not the whole previous layer, unlike a Dense Layer's full mesh. Multiple filters stack into one output vector.

## Inputs

| ID | Label | Type | Unwired default |
| --- | --- | --- | --- |
| `in` | Values In | any | [] |
| `enabled` | Enabled | boolean | true |

## Outputs

| ID | Label | Type | Default |
| --- | --- | --- | --- |
| `out` | Feature Map | any | undefined |

## Configuration defaults

```json
{
  "filters": 4,
  "kernelSize": 3,
  "stride": 1,
  "activation": "relu",
  "seed": 42
}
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

[src/lib/execution-helpers.ts:322](../../src/lib/execution-helpers.ts#L322)

```typescript
case "conv1dLayer": {
      const xs = toNumberVector(inputs.in);
      const filters = Math.max(1, Math.min(32, Math.floor(Number(config.filters ?? 4) || 1)));
      const kernelSize = Math.max(1, Math.min(16, Math.floor(Number(config.kernelSize ?? 3) || 1)));
      const stride = Math.max(1, Math.floor(Number(config.stride ?? 1) || 1));
      const seed = Math.floor(Number(config.seed ?? 42) || 0);
      const activation = config.activation ?? "relu";
      outputs.out = conv1dForward(xs, seed, kernelSize, filters, stride, activation);
      break;
    }
```

## Implementation references

- [src/lib/execution-helpers.ts:82](../../src/lib/execution-helpers.ts#L82)
- [backend/engine/passive.py:299](../../backend/engine/passive.py#L299)

## Verification limits

- Default passive probe is an observation, not proof of all configurations, trigger behavior, or correctness. See ../NODE_RUNTIME_AUDIT.md and ../AUDIT_VALIDATION.md for test evidence.
- Enabled=false uses the runtime bypass mapping; bypass output can differ from the normal declared output type.

Source fingerprint: `7e9d192bd3a559a7c50253919867601ef02c311d61e859f7afb4cadcfa508430`. Rebuild with `npm run docs:index`.
