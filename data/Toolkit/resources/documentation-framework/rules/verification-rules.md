# Verification rules

> Adapt this checklist to the project and remove this note. Replace placeholders with real checks; omit items that do not apply.

## Every change

- Confirm the intended behavior and inspect the diff for unrelated changes.
- Run the smallest relevant check: `[focused check]`. Before handoff, run the project gate: `[full gate]`.
- Check affected contracts, documentation and links; update generated artifacts only through the project's build workflow.
- Record the checks and their results; report failures, skipped checks and remaining risks accurately.

## As applicable

- For interface or interactive changes, exercise affected paths and relevant screen sizes or accessibility states.
- For data, schema or integrations, check representative valid and failure cases and backward compatibility where required.
- For build or deployment changes, verify the produced artifact in the environment where it will be used.
- When a defect may recur, prefer a focused automated regression check where it can reliably express the expected behavior.
