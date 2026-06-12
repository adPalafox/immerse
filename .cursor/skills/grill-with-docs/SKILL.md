---
name: grill-with-docs
description: >-
  Stress-test an Immerse plan against CONTEXT.md and ADRs. Use when designing
  features, reviewing architecture proposals, or resolving ambiguous domain
  language before implementation.
---

# Grill With Docs

Interview the plan against documented language and decisions. Resolve dependencies one decision at a time.

## Before questioning

1. Read [CONTEXT.md](../../../CONTEXT.md)
2. Skim [docs/adr/README.md](../../../docs/adr/README.md) for decisions the plan might touch
3. Explore code if the plan claims how something works today

## During the session

### Challenge glossary conflicts

If the plan uses a term that conflicts with [CONTEXT.md](../../../CONTEXT.md), call it out. Propose the canonical term.

### Sharpen fuzzy language

Overload words ("account", "user", "session") → pick one meaning or add distinct terms to CONTEXT.md.

### Stress-test with scenarios

Invent concrete edge cases that probe boundaries between concepts.

### Cross-reference code

If code contradicts the plan, surface it explicitly.

### Update docs inline

- Resolved term → update [CONTEXT.md](../../../CONTEXT.md) immediately ([CONTEXT-FORMAT.md](../../../docs/CONTEXT-FORMAT.md))
- Load-bearing irreversible choice → offer ADR ([write-adr](../write-adr/SKILL.md))

## Pace

Ask one question at a time when interacting with the user. Provide a recommended answer with each question.

## CONTEXT.md rules

Glossary only — no implementation, no specs. Create terms lazily; do not batch updates.

## ADR rules

Offer only when hard to reverse, surprising, and a real trade-off. See [ADR-FORMAT.md](../../../docs/ADR-FORMAT.md).
