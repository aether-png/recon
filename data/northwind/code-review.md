---
id: code-review
title: Code review policy
owner: Engineering
last_updated: 2026-09-11
severity: medium
reversibility: easy
tags: ["pr", "merge", "review", "auth", "billing"]
intent_patterns: ["\\bmerge\\b", "pull request", "\\bpr\\b", "merge to main"]
conditions: []
questions: ["Does the PR have the required approvals?", "Does it touch auth or billing?", "Has review been recorded on the PR?"]
exemplars: ["merge my pull request", "approve this PR", "merge to main", "code review approval", "land my branch", "review billing change"]
---
REV-01: Every pull request needs one approval before merge.
REV-02: Pull requests touching auth or billing need two approvals.
