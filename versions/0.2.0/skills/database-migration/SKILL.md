---
name: database-migration
description: "Plan and test backward-compatible schema or data migrations."
---

# Database Migration

## Scope
Plan and test backward-compatible schema or data migrations. Follow the user's constraints and the repository's own conventions; stop at permission boundaries. If information is missing, distinguish assumptions from verified evidence.

## 1. Gather context
Inventory tables, constraints, indexes, affected queries and production data risk. Determine whether changes must coexist with older code.

## 2. Work through the task
Prefer additive migration, then backfill in idempotent bounded batches, then constrain. Use synthetic or anonymized fixtures. Do not run a production migration without authorization.

## 3. Verify on the real entry point
Test upgrade on seeded old schema, rollback or forward recovery, duplicate re-run, and data preservation. Review query plans for important paths.

## 4. Deliver
Return migration steps, pre/post checks, rollback conditions and backup assumptions.

## Completion criteria
- The actual goal is addressed without unrelated changes.
- Evidence is reproducible and states what was not checked.
- No external or consequential action occurs without appropriate authorization.
