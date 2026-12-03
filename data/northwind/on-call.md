---
id: on-call
title: On-call rotation
owner: SRE
last_updated: 2026-05-03
severity: medium
reversibility: easy
tags: ["oncall", "signoff", "rotation"]
intent_patterns: ["\\bon-call\\b", "oncall", "delegate sign-off", "rotation"]
conditions: []
questions: ["Who is listed in the current on-call topic?", "Was delegation recorded in writing?", "Does the rotation cover this service?"]
exemplars: ["who is on call", "on-call rotation", "delegate sign-off", "current oncall engineer", "SRE rotation", "on-call approval"]
---
ONC-01: The current on-call engineer is listed in the #oncall channel topic.
ONC-02: The rotation changes weekly.
ONC-03: On-call may delegate sign-off in writing.
