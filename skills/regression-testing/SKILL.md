---
name: regression-testing
description: "Design deterministic regression tests and select appropriate unit, integration and end-to-end coverage."
---

# Regression Testing

## Scope
Design deterministic regression tests and select appropriate unit, integration and end-to-end coverage. Follow the user's constraints and the repository's own conventions; stop at permission boundaries. If information is missing, distinguish assumptions from verified evidence.

## 1. Gather context
Identify observable behavior and relevant contract. Inventory fixtures and the existing suite, not assumptions about library behavior.

## 2. Work through the task
Create a minimal failing case and representative positive/negative controls. Use a fake clock for time logic, synthetic fixtures, stable boundaries and explicit timeouts.

## 3. Verify on the real entry point
Run the test against the original implementation where practical, then the fix and nearby tests. Treat flakes and skipped cases separately from failures.

## 4. Deliver
Return test names, exact commands, pass/fail/skip counts, and gaps; never report generated tests as executed.

## Completion criteria
- The actual goal is addressed without unrelated changes.
- Evidence is reproducible and states what was not checked.
- No external or consequential action occurs without appropriate authorization.
