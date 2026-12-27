---
name: repro-first
description: "Investigate a software defect using a minimal reproducible example before changing code."
---

# Repro First

## Scope
Investigate a software defect using a minimal reproducible example before changing code. Follow the user's constraints and the repository's own conventions; stop at permission boundaries. If information is missing, distinguish assumptions from verified evidence.

## 1. Gather context
Capture exact error, version, inputs and expected result. Reduce the case without changing the failing behavior. Avoid unrelated cleanup.

## 2. Work through the task
Trace the first divergence between expected and actual state. Form a hypothesis and use a small discriminating test. Fix root cause, not only symptom.

## 3. Verify on the real entry point
Demonstrate regression failing before the fix and passing afterward; add a control case. Run relevant existing tests and report unrun checks.

## 4. Deliver
Return reproduction, root cause, narrow diff, before/after evidence and remaining risks.

## Completion criteria
- The actual goal is addressed without unrelated changes.
- Evidence is reproducible and states what was not checked.
- No external or consequential action occurs without appropriate authorization.
