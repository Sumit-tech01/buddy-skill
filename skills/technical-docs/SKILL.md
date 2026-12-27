---
name: technical-docs
description: "Write maintainable technical documentation and how-to guides grounded in the code."
---

# Technical Docs

## Scope
Write maintainable technical documentation and how-to guides grounded in the code. Follow the user's constraints and the repository's own conventions; stop at permission boundaries. If information is missing, distinguish assumptions from verified evidence.

## 1. Gather context
Identify the reader and task, inspect actual config and CLI help, and distinguish examples from real values. Check version-specific official docs.

## 2. Work through the task
Start with a short outcome and prerequisites, then a minimal command sequence. Describe common errors and rollback. Never include real credentials or private paths.

## 3. Verify on the real entry point
Execute the minimal example in a safe test environment or mark unverified. Check links and consistency with code and supported modes.

## 4. Deliver
Return documentation changes, commands actually checked, examples and open questions.

## Completion criteria
- The actual goal is addressed without unrelated changes.
- Evidence is reproducible and states what was not checked.
- No external or consequential action occurs without appropriate authorization.
