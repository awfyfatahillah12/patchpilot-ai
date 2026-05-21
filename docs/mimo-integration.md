# Xiaomi MiMo Integration

PatchPilot is prepared for Xiaomi MiMo API credits as the review reasoning layer.

## Planned request shape

```json
{
  "model": "mimo-reasoning-model",
  "messages": [
    {"role": "system", "content": "You are a senior code reviewer. Analyze diff findings and produce actionable PR comments."},
    {"role": "user", "content": "DIFF_CONTEXT + DETERMINISTIC_FINDINGS"}
  ]
}
```

## MiMo tasks

- Explain security impact in plain language.
- Reduce false positives from rule-based detection.
- Generate safer patch suggestions.
- Generate Indonesian and English summaries.
- Produce test plans for validation.
- Benchmark against Claude, GPT, and DeepSeek.

## Why MiMo fits

Code review requires multi-step reasoning: understand context, classify risk, explain consequences, propose a fix, and verify with tests. This maps directly to MiMo reasoning and coding capabilities.
