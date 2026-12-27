---
name: release-qa
description: "Verify a release candidate using representative flows and a go/no-go checklist."
---

# Release Qa

## Scope
Verify a release candidate using representative flows and a go/no-go checklist. Follow the user's constraints and the repository's own conventions; stop at permission boundaries. If information is missing, distinguish assumptions from verified evidence.

## 1. Gather context
Identify release scope, environment, rollback plan and smoke scenarios. Compare actual commit and build with the proposed release.

## 2. Work through the task
Prioritize broken critical user flows, security, accessibility and data migration. Exercise first-time and returning user states; use sandbox payment or mock integrations.

## 3. Verify on the real entry point
Record every result as verified, failed, skipped or blocked. Stop for unresolved destructive actions, secrets, unexpected costs or critical failures.

## 4. Deliver
Return a concise readiness summary with exact versions, evidence, residual risks and the decision still needed.

## Completion criteria
- The actual goal is addressed without unrelated changes.
- Evidence is reproducible and states what was not checked.
- No external or consequential action occurs without appropriate authorization.
