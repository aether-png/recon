---
id: data-access
title: Production data handling
owner: Security
last_updated: 2026-02-20
severity: high
reversibility: hard
tags: ["data", "customer", "production", "ai"]
intent_patterns: ["production customer data", "customer rows", "copy.*laptop", "paste.*chatbot", "external ai"]
conditions: []
questions: ["Can you use sanitized data instead?", "Is there an approved environment for this data?", "Does the request expose customer information?"]
exemplars: ["paste customer data into AI", "copy production rows", "download customer records", "send data to chatbot", "put production data on laptop", "external AI customer data"]
---
DATA-01: Production customer data may not be copied to laptops or pasted into external AI tools.
Use approved sanitized datasets for troubleshooting.
