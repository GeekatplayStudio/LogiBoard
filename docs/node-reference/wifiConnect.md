# WiFi Connect (`wifiConnect`)

Category: Device Lab

## Intended behavior

Joins a WiFi network with WPA2/WPA3 security. Simulated on the canvas (connects when SSID is set and the password meets the 8-char WPA minimum); on-device it runs WiFi.begin().

## Inputs

| ID | Label | Type | Unwired default |
| --- | --- | --- | --- |
| `inTrigger` | Connect | trigger | undefined |
| `ssid` | SSID | string | "" |
| `password` | Password | string | "" |

## Outputs

| ID | Label | Type | Default |
| --- | --- | --- | --- |
| `outTrigger` | Done | trigger | undefined |
| `connected` | Connected | boolean | undefined |
| `ip` | IP | string | undefined |
| `rssi` | RSSI | number | undefined |

## Configuration defaults

```json
{
  "security": "wpa2",
  "connected": false,
  "ip": "",
  "rssi": 0
}
```

## Observed frontend behavior

This calls the production passive computation with the declared input/config defaults. Cached state, trigger execution and project wiring are separate.

```json
{
  "kind": "passive-default-probe",
  "outputs": {
    "connected": false,
    "ip": "",
    "rssi": 0
  }
}
```

## Observed backend behavior

Offline production passive computation with the same declared defaults; no device or model service is invoked.

```json
{
  "kind": "passive-default-probe",
  "outputs": {
    "connected": false,
    "ip": "",
    "rssi": 0
  }
}
```

## Current frontend implementation

Extracted production branches; helper calls and project execution context are defined in the referenced modules.

[src/lib/device-node-compute.ts:58](../../src/lib/device-node-compute.ts#L58)

```typescript
wifiConnect: (_inputs, config) => ({
    connected: Boolean(config.connected),
    ip: String(config.ip ?? ""),
    rssi: Number(config.rssi ?? 0),
  })
```

[src/lib/device-node-compute.ts:85](../../src/lib/device-node-compute.ts#L85)

```typescript
wifiConnect: (inputs, config) => {
    const result = simWifiConnect(String(inputs.ssid ?? ""), String(inputs.password ?? ""));
    return {
      // Fire Done either way; the Connected output reports the outcome.
      nextTriggerPort: "outTrigger",
      updatedConfig: { ...config, ...result },
    };
  }
```

## Implementation references

- [src/lib/device-node-compute.ts:58](../../src/lib/device-node-compute.ts#L58)
- [backend/engine/device.py:66](../../backend/engine/device.py#L66)

## Verification limits

- Default passive probe is an observation, not proof of all configurations, trigger behavior, or correctness. See ../NODE_RUNTIME_AUDIT.md and ../AUDIT_VALIDATION.md for test evidence.
- Trigger inputs schedule actions; passive evaluation alone does not execute those actions. Wire a trigger source and test the full chain.
- Software simulation does not establish physical device, firmware, camera or transport correctness.

Source fingerprint: `7e9d192bd3a559a7c50253919867601ef02c311d61e859f7afb4cadcfa508430`. Rebuild with `npm run docs:index`.
