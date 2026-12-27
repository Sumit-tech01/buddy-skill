---
name: architecture-review
description: "Evaluate a proposed system architecture and make its critical tradeoffs explicit."
---

# Architecture Review

## Scope
Evaluate a proposed system architecture and make its critical tradeoffs explicit. Follow the user's constraints and the repository's own conventions; stop at permission boundaries. If information is missing, distinguish assumptions from verified evidence.

## 1. Gather context
State goals, expected load, failure tolerance, budget, compliance boundaries and known unknowns. Map the current system and the interfaces that must remain stable.

## 2. Work through the task
Compare at least two feasible designs, including a simpler option. Separate control/data paths, state ownership and recovery. Avoid adding infrastructure merely for sophistication.

## 3. Verify on the real entry point
Check failure cases, throughput assumptions and operational cost estimates using sources; record what requires a spike or load test.

## 4. Deliver
Return a decision record: chosen design, alternatives, assumptions, risks, measurable acceptance criteria.

## Completion criteria
- The actual goal is addressed without unrelated changes.
- Evidence is reproducible and states what was not checked.
- No external or consequential action occurs without appropriate authorization.
