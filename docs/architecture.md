# Architecture

PatchPilot AI is designed as a code-review agent pipeline.

```text
Git Diff
  -> Diff Parser
  -> Deterministic Risk Detector
  -> Reasoning Layer (MiMo / Claude / GPT / DeepSeek)
  -> Patch Planner
  -> Test Planner
  -> Markdown PR Review Export
```

## Components

## 1. Diff Parser
Extracts file paths, added lines, removed lines, and nearby code context.

## 2. Risk Detector
Uses deterministic rules for high-confidence issues such as SQL injection, hardcoded secrets, unsafe shell execution, missing auth guards, missing error handling, and missing tests.

## 3. Reasoning Layer
The reasoning model receives normalized diff context and preliminary findings. It explains impact, filters false positives, proposes safer patches, and generates a developer-friendly review.

## 4. Patch Planner
Turns review findings into concrete before/after suggestions.

## 5. Test Planner
Suggests unit/integration/security regression tests.

## 6. Report Exporter
Outputs GitHub-ready Markdown for PR comments.
