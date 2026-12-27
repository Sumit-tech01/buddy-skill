---
name: retrieval-evaluation
description: "Build or assess a retrieval-augmented generation workflow using grounded examples."
---

# Retrieval Evaluation

## Scope
Build or assess a retrieval-augmented generation workflow using grounded examples. Follow the user's constraints and the repository's own conventions; stop at permission boundaries. If information is missing, distinguish assumptions from verified evidence.

## 1. Gather context
Define source permissions, chunking constraints, answer expectations and test corpus provenance. Avoid inaccessible or private source copies.

## 2. Work through the task
Track source IDs, dates and retrieval filters. Build an evaluation set covering exact match, semantic match, insufficient evidence and conflicting evidence.

## 3. Verify on the real entry point
Measure retrieval and answer quality on labeled fixtures, test source citations and abstention. Identify latency/cost by stage; don't invent metrics.

## 4. Deliver
Return corpus assumptions, retrieval metrics, representative failures and next recommended experiment.

## Completion criteria
- The actual goal is addressed without unrelated changes.
- Evidence is reproducible and states what was not checked.
- No external or consequential action occurs without appropriate authorization.
