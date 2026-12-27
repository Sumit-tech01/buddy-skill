---
name: whatsapp-agent-integration
description: "Design a consent-based WhatsApp business agent integration using authorized APIs."
---

# Whatsapp Agent Integration

## Scope
Design a consent-based WhatsApp business agent integration using authorized APIs. Follow the user's constraints and the repository's own conventions; stop at permission boundaries. If information is missing, distinguish assumptions from verified evidence.

## 1. Gather context
Confirm use of official provider or authorized integration, approved business identity, consent and applicable messaging window. Decide which data must be stored.

## 2. Work through the task
Use a verified webhook, validate signed provider requests with documented methods, deduplicate events, route uncertain inputs to humans. Avoid bulk unsolicited outreach and personal-account automation.

## 3. Verify on the real entry point
Test synthetic inbound events, duplicates, service outages, malformed signatures, opt-out and approval-gated outbound messages. Never send real test messages without approval.

## 4. Deliver
Return integration contract, consent/state handling, sandbox test evidence and deployment prerequisites.

## Completion criteria
- The actual goal is addressed without unrelated changes.
- Evidence is reproducible and states what was not checked.
- No external or consequential action occurs without appropriate authorization.
