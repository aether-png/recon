---
id: billing-freeze
title: Billing change freeze
owner: Finance Systems
last_updated: 2026-10-01
severity: high
reversibility: hard
tags: ["billing", "freeze", "finance"]
intent_patterns: ["\\bbilling\\b", "invoice service", "payment service", "charge customer"]
conditions: [{"days_to_month_end_lte":2},{"day_of_month_lte":2}]
questions: ["Do you have finance sign-off?", "Is this within the billing freeze window?", "Can the change wait until the freeze ends?"]
exemplars: ["change billing service", "update invoice logic", "modify payment processing", "billing production change", "alter charge flow", "billing deploy"]
---
BIL-01: Do not change the billing service during the last three calendar days of a month or first two days of the next month without finance sign-off.
BIL-02: Put finance approval in the change record.
