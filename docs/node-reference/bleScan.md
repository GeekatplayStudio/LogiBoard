# BLE Scan (`bleScan`)

Category: Device Lab

## Intended behavior

Scans for Bluetooth Low Energy advertisers for the configured duration. Simulated on the canvas; on-device it uses the NimBLE scanner.

## Inputs

| ID | Label | Type | Unwired default |
| --- | --- | --- | --- |
| `inTrigger` | Scan | trigger | undefined |

## Outputs

| ID | Label | Type | Default |
| --- | --- | --- | --- |
| `outTrigger` | Done | trigger | undefined |
| `devices` | Devices | any | undefined |
| `count` | Count | number | undefined |

## Configuration defaults

```json
{
  "durationMs": 3000,
  "devices": []
}
```

## Observed frontend behavior

This calls the production passive computation with the declared input/config defaults. Cached state, trigger execution and project wiring are separate.

```json
{
  "kind": "passive-default-probe",
  "outputs": {
    "devices": [],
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
    "devices": [],
    "count": 0
  }
}
```

## Current frontend implementation

Extracted production branches; helper calls and project execution context are defined in the referenced modules.

[src/lib/device-node-compute.ts:63](../../src/lib/device-node-compute.ts#L63)

```typescript
bleScan: (_inputs, config) => {
    const devices = toList(config.devices);
    return { devices, count: devices.length };
  }
```

[src/lib/device-node-compute.ts:94](../../src/lib/device-node-compute.ts#L94)

```typescript
bleScan: (_inputs, config) => ({
    nextTriggerPort: "outTrigger",
    updatedConfig: { ...config, devices: [...SIM_BLE_DEVICES] },
  })
```

## Implementation references

- [src/lib/device-node-compute.ts:63](../../src/lib/device-node-compute.ts#L63)
- [backend/engine/device.py:67](../../backend/engine/device.py#L67)

## Verification limits

- Default passive probe is an observation, not proof of all configurations, trigger behavior, or correctness. See ../NODE_RUNTIME_AUDIT.md and ../AUDIT_VALIDATION.md for test evidence.
- Trigger inputs schedule actions; passive evaluation alone does not execute those actions. Wire a trigger source and test the full chain.
- Software simulation does not establish physical device, firmware, camera or transport correctness.

Source fingerprint: `7e9d192bd3a559a7c50253919867601ef02c311d61e859f7afb4cadcfa508430`. Rebuild with `npm run docs:index`.
