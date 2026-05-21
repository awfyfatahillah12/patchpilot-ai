# Xiaomi MiMo 100T Application Draft

## Email

awfymailar@gmail.com

## Agent tools

Claude Code, OpenClaw, Hermes Agent, Cursor, Custom agent I built

## Primary model series

Claude, GPT, DeepSeek, MiMo

## Proof URL

http://52.221.221.71/patchpilot-ai/

## Work description

I built PatchPilot AI, an autonomous code review agent that analyzes Git diffs and generates structured pull request review reports. It solves the problem of slow and inconsistent code reviews for solo developers and small teams. The workflow parses changed files, identifies risky added lines, classifies issues across security, bugs, performance, maintainability, and missing tests, then generates severity-based comments, suggested fixes, test recommendations, and a GitHub-ready Markdown report.

The project is designed as an AI-driven workflow with multi-step reasoning: understand code context, detect risk patterns, explain impact, propose safer patches, and recommend validation tests. The current live demo works without external API keys using a deterministic risk detector, and the repository includes sample vulnerable diffs, a CLI analyzer, generated review reports, architecture documentation, a MiMo integration plan, and an evaluation plan.

I plan to use Xiaomi MiMo API credits as the reasoning layer for deeper code review, false-positive filtering, patch explanation, multilingual English/Indonesian summaries, and model benchmarking against Claude, GPT, and DeepSeek. MiMo will receive normalized diff context plus deterministic findings and return actionable PR comments that developers can paste directly into GitHub reviews.
