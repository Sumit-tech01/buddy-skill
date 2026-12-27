---
name: api-contract
description: "Design or change a backend API with explicit input, authorization and error contracts."
---

# Api Contract

## Scope
Design or change a backend API with explicit input, authorization and error contracts. Follow the user's constraints and the repository's own conventions; stop at permission boundaries. If information is missing, distinguish assumptions from verified evidence.

## 1. Gather context
Identify caller, operation, HTTP method, resources and existing authentication policy. Define required, optional and invalid inputs without guessing permissions.

## 2. Work through the task
Validate server-side with the existing schema tooling. Use consistent errors, bounded payloads, and stable identifiers. Do not return private fields to unauthorized callers.

## 3. Verify on the real entry point
Exercise success, malformed input, missing resource, unauthorized access, and duplicate submission. Verify response schema and compatibility.

## 4. Deliver
Return route details, request/response example with synthetic data, migration impact and test results.

## Completion criteria
- The actual goal is addressed without unrelated changes.
- Evidence is reproducible and states what was not checked.
- No external or consequential action occurs without appropriate authorization.
