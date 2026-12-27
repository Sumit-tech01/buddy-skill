---
name: pipeline-reliability
description: "Create or repair CI/CD workflows with bounded permissions and reproducible tests."
---

# Pipeline Reliability

## Scope
Create or repair CI/CD workflows with bounded permissions and reproducible tests. Follow the user's constraints and the repository's own conventions; stop at permission boundaries. If information is missing, distinguish assumptions from verified evidence.

## 1. Gather context
Read current workflow triggers, runner OS, cache keys, version pins, secret dependencies and deployment gates. Identify the failing job and logs.

## 2. Work through the task
Use least-privilege permissions, explicit dependency versions and safe concurrency. Separate test from deployment; avoid leaking secrets and never enable production actions casually.

## 3. Verify on the real entry point
Validate workflow syntax, local build and targeted CI where permitted. Confirm deployment remains approval-gated and rollback documented.

## 4. Deliver
Return workflow diff, expected jobs, local/hosted check results and a clear list of unverified provider-specific behavior.

## Completion criteria
- The actual goal is addressed without unrelated changes.
- Evidence is reproducible and states what was not checked.
- No external or consequential action occurs without appropriate authorization.
