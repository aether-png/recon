---
id: dependency-policy
title: Dependency policy
owner: Platform
last_updated: 2026-07-28
severity: low
reversibility: easy
tags: ["dependency", "license", "third-party"]
intent_patterns: ["new dependency", "third-party dependency", "\\bnpm install\\b", "add package"]
conditions: []
questions: ["Is the dependency on the shared license list?", "Has a license check been recorded?", "Is there an approved existing dependency?"]
exemplars: ["add a new dependency", "install npm package", "use third party library", "add vendor package", "new open source library", "dependency license check"]
---
DEP-01: New third-party dependencies need a license check against the shared list.
Attach the license result to the pull request.
