# PatchPilot AI

Autonomous PR review agent for small teams. PatchPilot analyzes Git diffs, detects security/bug/performance/maintainability risks, suggests patches, recommends tests, and exports GitHub-ready review reports.

Live demo target: `http://52.221.221.71/patchpilot-ai/`

## Why this exists

Small teams and solo builders often skip deep code review because it is slow and inconsistent. PatchPilot turns a raw `git diff` into a structured review workflow:

1. Parse changed files and added lines.
2. Detect risky patterns using deterministic rules.
3. Classify findings by category and severity.
4. Generate review comments with explanations.
5. Suggest safer patch snippets.
6. Recommend validation tests.
7. Export a Markdown PR review.

The current demo includes a local rule engine so it works without external API keys. The architecture is prepared for Xiaomi MiMo API credits as the reasoning layer for deeper code understanding, patch explanation, and multilingual summaries.

## Features

- Paste Git diff or load sample vulnerable diffs.
- Analyze JavaScript/TypeScript/Python/SQL-like patterns.
- Detect common issues:
  - SQL injection / unsafe query construction
  - missing auth checks on sensitive routes
  - hardcoded secrets
  - dangerous shell execution
  - weak randomness
  - missing error handling / tests
- Generate severity-tagged review comments.
- Generate Markdown report.
- Download report as `.md`.
- MiMo integration documentation.

## Repository structure

```text
patchpilot-ai/
  app/
    index.html
    style.css
    app.js
  examples/
    vulnerable-express-route.diff
    unsafe-python-sql.diff
    missing-tests-react.diff
  reports/
    sample-review.md
  docs/
    architecture.md
    mimo-integration.md
    evaluation-plan.md
  scripts/
    analyze-diff.js
  README.md
  package.json
  LICENSE
```

## Run locally

```bash
npm install
npm run analyze -- examples/vulnerable-express-route.diff
npm run serve
```

Or open `app/index.html` directly in a browser.

## MiMo integration plan

PatchPilot is designed to route findings through a MiMo-compatible reasoning step:

```text
Diff parser -> deterministic risk detector -> MiMo reasoning prompt -> review report -> Markdown export
```

MiMo can improve:

- Code context understanding
- False-positive filtering
- Patch generation
- Indonesian/English review summaries
- Benchmarking against Claude, GPT, and DeepSeek

See `docs/mimo-integration.md`.

## Xiaomi MiMo grant relevance

PatchPilot is an AI-driven workflow project. It solves a real developer productivity problem and has a clear agentic flow: understand code context, classify risk, explain impact, propose patches, and recommend tests.
