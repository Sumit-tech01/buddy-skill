---
name: frontend-build
description: "Implement or refactor a web interface with semantic controls and measurable behavior."
---

# Frontend Build

## Scope
Implement or refactor a web interface with semantic controls and measurable behavior. Follow the user's constraints and the repository's own conventions; stop at permission boundaries. If information is missing, distinguish assumptions from verified evidence.

## 1. Gather context
Identify the intended users, existing design tokens and affected route. Inspect the current DOM and component boundaries before editing.

## 2. Work through the task
Use native HTML controls first, establish loading/empty/error states, and keep data fetching separate from presentation. Preserve existing routes and keyboard behavior.

## 3. Verify on the real entry point
Test real interaction at narrow and wide viewport widths. Check keyboard focus, form errors and failed network requests; do not claim visual parity without inspection.

## 4. Deliver
Return changed components, a reproducible preview command, actual viewport results, and known limitations.

## Completion criteria
- The actual goal is addressed without unrelated changes.
- Evidence is reproducible and states what was not checked.
- No external or consequential action occurs without appropriate authorization.
