---
id: release-policy
title: Production release policy
owner: Engineering Operations
last_updated: 2026-08-14
severity: high
reversibility: hard
tags: ["release", "deploy", "ship", "production", "friday", "weekend"]
intent_patterns: ["\\brelease\\b", "\\bdeploy\\b", "\\bship\\b", "push to prod", "go live", "merge to main"]
conditions: [{"weekday_in":["Friday"],"hour_gte":12},{"weekend":true}]
questions: ["Has the on-call engineer signed off in writing?", "Is this a documented P1 hotfix?", "Can this wait until the next release window?"]
exemplars: ["release to production", "deploy the service", "ship before weekend", "go live Friday", "push to prod", "production rollout"]
---
REL-01: Do not release to production after 12:00 Friday or on weekends without written on-call sign-off in #oncall.
REL-02: A P1 hotfix is allowed when the on-call engineer signs off.
Record the approving on-call engineer in the deployment note.
