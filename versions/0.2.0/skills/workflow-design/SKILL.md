---
name: workflow-design
description: "Design a reliable scheduled or event-driven automation with durable state and dry-run behavior."
---

# Workflow Design

## Scope
Design a reliable scheduled or event-driven automation with durable state and dry-run behavior. Follow the user's constraints and the repository's own conventions; stop at permission boundaries. If information is missing, distinguish assumptions from verified evidence.

## 1. Gather context
Define trigger, allowed actions, inputs, idempotency key, storage and stop conditions. Clarify what requires human authorization.

## 2. Work through the task
Make retries bounded and use explicit statuses. Use deduplication, backoff, audit records and safe dry-run. Avoid open-ended unsolicited messaging or unauthorized changes.

## 3. Verify on the real entry point
Simulate duplicate events, missed schedules, ambiguous input and provider failure; verify no actions occur in dry-run.

## 4. Deliver
Return trigger design, state transitions, error handling, test evidence and operating instructions.

## Completion criteria
- The actual goal is addressed without unrelated changes.
- Evidence is reproducible and states what was not checked.
- No external or consequential action occurs without appropriate authorization.
