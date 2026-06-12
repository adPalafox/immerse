---
name: write-adr
description: >-
  Record a major Immerse architecture decision as an ADR. Use when choosing
  stack, boundaries, integration patterns, or other hard-to-reverse trade-offs
  — or when the user asks to document a decision.
---

# Write ADR

## When to write

All three must be true:

1. Hard to reverse
2. Surprising without context
3. Result of a real trade-off

If any is missing, skip the ADR — update code or `CONTEXT.md` instead.

## Steps

1. Scan [docs/adr/](../../../docs/adr/) for the highest `NNNN` prefix.
2. Copy [docs/templates/adr.md](../../../docs/templates/adr.md) → `docs/adr/NNNN-slug.md`.
3. Write 1–3 sentences: context, decision, why.
4. Add optional sections only if they add value ([ADR-FORMAT.md](../../../docs/ADR-FORMAT.md)).
5. Add a row to [docs/adr/README.md](../../../docs/adr/README.md).
6. Add a row to [README.md](../../../README.md) ADR table.

## Quality bar

- Title states the decision, not the process ("Postgres for persistence" not "Database discussion")
- No implementation detail that belongs in code comments
- Record rejected alternatives only when the rejection is non-obvious

## Examples that qualify

- Monorepo vs polyrepo
- Event-driven integration between modules
- Auth provider with lock-in
- Deliberate deviation from obvious approach ("manual SQL because …")

## Examples that do not

- Routine library choice with easy swap
- Obvious folder layout for a single app
- Formatting or lint preferences (use rules instead)
