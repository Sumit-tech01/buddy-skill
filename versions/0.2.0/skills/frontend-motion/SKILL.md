---
name: frontend-motion
description: "Add purposeful motion to UI without layout instability or accessibility regressions."
---

# Frontend Motion

## Scope
Add purposeful motion to UI without layout instability or accessibility regressions. Follow the user's constraints and the repository's own conventions; stop at permission boundaries. If information is missing, distinguish assumptions from verified evidence.

## 1. Gather context
Choose a precise state transition to clarify and identify what triggers it. Audit existing motion utilities and reduced-motion handling.

## 2. Work through the task
Prefer opacity and transform. Avoid layout-changing animation for long lists. Preserve the final resting state and avoid motion-dependent comprehension.

## 3. Verify on the real entry point
Compare before/after focus and pointer interactions, test reduced motion, and inspect for clipped content. Report any unverified mobile behavior.

## 4. Deliver
Return the interaction states and durations with test evidence; avoid animation for its own sake.

## Completion criteria
- The actual goal is addressed without unrelated changes.
- Evidence is reproducible and states what was not checked.
- No external or consequential action occurs without appropriate authorization.
