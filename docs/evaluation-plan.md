# Evaluation Plan

PatchPilot will evaluate model quality with fixed diff fixtures.

## Metrics

- Finding recall: did the model catch known issues?
- False-positive rate: did it invent irrelevant issues?
- Patch usefulness: is the suggested fix safe and specific?
- Test recommendation quality: does it cover the changed behavior?
- Developer clarity: is the review actionable?

## Benchmark set

- `vulnerable-express-route.diff`
- `unsafe-python-sql.diff`
- `missing-tests-react.diff`

## Models to compare

- Xiaomi MiMo
- Claude
- GPT
- DeepSeek

## Output

Each model produces a Markdown PR review. Reviews are scored by issue coverage, correctness, and usefulness.
