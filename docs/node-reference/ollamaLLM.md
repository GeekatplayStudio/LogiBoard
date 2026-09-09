# Ollama LLM (`ollamaLLM`)

Category: AI & Scripts

## Intended behavior

Queries a local Ollama Large Language Model.

## Inputs

| ID | Label | Type | Unwired default |
| --- | --- | --- | --- |
| `inTrigger` | Generate | trigger | undefined |
| `prompt` | Prompt | string | "Why is the sky blue?" |

## Outputs

| ID | Label | Type | Default |
| --- | --- | --- | --- |
| `outTrigger` | Out | trigger | undefined |
| `response` | Response | string | undefined |

## Configuration defaults

```json
{
  "model": "llama3",
  "systemPrompt": "You are a helpful and concise assistant."
}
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

- [backend/engine/device.py:6](../../backend/engine/device.py#L6)
- [backend/engine/active.py:79](../../backend/engine/active.py#L79)

## Verification limits

- Default passive probe is an observation, not proof of all configurations, trigger behavior, or correctness. See ../NODE_RUNTIME_AUDIT.md and ../AUDIT_VALIDATION.md for test evidence.
- Trigger inputs schedule actions; passive evaluation alone does not execute those actions. Wire a trigger source and test the full chain.
- Requires backend/external runtime. Live model/script behavior is not established by this probe.

Source fingerprint: `7e9d192bd3a559a7c50253919867601ef02c311d61e859f7afb4cadcfa508430`. Rebuild with `npm run docs:index`.
