---
name: performance-budget
description: "Measure performance bottlenecks before making web or backend optimizations."
---

# Performance Budget

## Scope
Measure performance bottlenecks before making web or backend optimizations. Follow the user's constraints and the repository's own conventions; stop at permission boundaries. If information is missing, distinguish assumptions from verified evidence.

## 1. Gather context
Record the baseline, environment, workload, cache state and observed slow path. Set a target budget only from known requirements.

## 2. Work through the task
Instrument high-value stages, constrain payloads and avoid repeated work. Select an optimization supported by a measurement, not a guess.

## 3. Verify on the real entry point
Repeat comparable cold/warm runs and capture p50/p95 if sample size supports it. Test behavior and error recovery after optimization.

## 4. Deliver
Return measurement method, before/after results with units, tradeoffs, and any synthetic-versus-production caveats.

## Completion criteria
- The actual goal is addressed without unrelated changes.
- Evidence is reproducible and states what was not checked.
- No external or consequential action occurs without appropriate authorization.
