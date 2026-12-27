---
name: mobile-app
description: "Design or implement portable mobile flows with offline and permission handling."
---

# Mobile App

## Scope
Design or implement portable mobile flows with offline and permission handling. Follow the user's constraints and the repository's own conventions; stop at permission boundaries. If information is missing, distinguish assumptions from verified evidence.

## 1. Gather context
Identify device range, platform conventions, data contracts and expected offline behavior. Review existing navigation rather than rebuilding it.

## 2. Work through the task
Keep permission requests contextual, provide denial alternatives, avoid logging sensitive identifiers and use local secure storage only when necessary.

## 3. Verify on the real entry point
Test navigation/back behavior, small screens, permission denial, airplane mode, rotation where relevant and resumed state. Distinguish emulator from real device tests.

## 4. Deliver
Return affected screens, build/run instructions, device coverage and explicit outstanding verification.

## Completion criteria
- The actual goal is addressed without unrelated changes.
- Evidence is reproducible and states what was not checked.
- No external or consequential action occurs without appropriate authorization.
