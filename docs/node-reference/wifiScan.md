# WiFi Scan (`wifiScan`)

Category: Device Lab

## Intended behavior

Scans for WiFi networks on the selected band (2.4 / 5 / 6 GHz). Simulated on the canvas; on-device it runs WiFi.scanNetworks().

## Inputs

| ID | Label | Type | Unwired default |
| --- | --- | --- | --- |
| `inTrigger` | Scan | trigger | undefined |

## Outputs

| ID | Label | Type | Default |
| --- | --- | --- | --- |
| `outTrigger` | Done | trigger | undefined |
| `networks` | Networks | any | undefined |
| `count` | Count | number | undefined |

## Configuration defaults

```json
{
  "band": "all",
  "networks": []
}
```

## Observed frontend behavior

This calls the production passive computation with the declared input/config defaults. Cached state, trigger execution and project wiring are separate.

```json
{
  "kind": "passive-default-probe",
  "outputs": {
    "networks": [],
    "count": 0
  }
}
```

## Observed backend behavior

Offline production passive computation with the same declared defaults; no device or model service is invoked.

```json
{
  "kind": "passive-default-probe",
  "outputs": {
    "networks": [],
    "count": 0
  }
}
```

## Current frontend implementation

Extracted production branches; helper calls and project execution context are defined in the referenced modules.

[src/lib/device-node-compute.ts:54](../../src/lib/device-node-compute.ts#L54)

```typescript
wifiScan: (_inputs, config) => {
    const networks = toList(config.networks);
    return { networks, count: networks.length };
  }
```

[src/lib/device-node-compute.ts:80](../../src/lib/device-node-compute.ts#L80)

```typescript
wifiScan: (_inputs, config) => ({
    nextTriggerPort: "outTrigger",
    updatedConfig: { ...config, networks: simWifiScan(String(config.band ?? "all")) },
  })
```

## Implementation references

- [src/lib/device-node-compute.ts:54](../../src/lib/device-node-compute.ts#L54)
- [backend/engine/device.py:65](../../backend/engine/device.py#L65)

## Verification limits

- Default passive probe is an observation, not proof of all configurations, trigger behavior, or correctness. See ../NODE_RUNTIME_AUDIT.md and ../AUDIT_VALIDATION.md for test evidence.
- Trigger inputs schedule actions; passive evaluation alone does not execute those actions. Wire a trigger source and test the full chain.
- Software simulation does not establish physical device, firmware, camera or transport correctness.

Source fingerprint: `7e9d192bd3a559a7c50253919867601ef02c311d61e859f7afb4cadcfa508430`. Rebuild with `npm run docs:index`.
