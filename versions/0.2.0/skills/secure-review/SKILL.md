---
name: secure-review
description: "Review authorized source code and configuration for defensive security and privacy risks."
---

# Secure Review

## Scope
Review authorized source code and configuration for defensive security and privacy risks. Follow the user's constraints and the repository's own conventions; stop at permission boundaries. If information is missing, distinguish assumptions from verified evidence.

## 1. Gather context
Confirm review scope and assets, data sensitivity and permission boundary. Use local code and sanitized examples; do not probe external services.

## 2. Work through the task
Inspect authorization at resource boundaries, input validation, secret handling, least privilege, dependencies, privacy minimization and auditability. Recommend repairs, not exploitation.

## 3. Verify on the real entry point
Add defensive tests for access denial, data filtering, safe parser behavior and fail-closed states using synthetic inputs. Leave live security testing to separately authorized review.

## 4. Deliver
Return severity grounded in impact, affected code, remediation, validation and disclosure guidance; omit actionable exploit chains.

## Completion criteria
- The actual goal is addressed without unrelated changes.
- Evidence is reproducible and states what was not checked.
- No external or consequential action occurs without appropriate authorization.
