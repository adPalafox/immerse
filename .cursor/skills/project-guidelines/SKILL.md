---
name: project-guidelines
description: >-
  Immerse project operating rules. Use when working in this repository to follow
  its docs, keep scope tight, make surgical changes, and verify behavior before
  finishing.
---

# Immerse Project Guidelines

Supplements [AGENTS.md](../../../AGENTS.md). On conflict, follow repo docs.

## Read first

For non-trivial tasks, use [README.md](../../../README.md) routing — do not read everything:

1. [AGENTS.md](../../../AGENTS.md)
2. [CONTEXT.md](../../../CONTEXT.md) — if the task touches product/domain language
3. Relevant ADRs in [docs/adr/](../../../docs/adr/) — before architecture or boundary changes
4. Task-matched skill from [.cursor/skills/](../)

## Working rules

- State assumptions when ambiguous; ask when interpretations diverge.
- Surgical edits only — no unrelated refactors or formatting sweeps.
- Prefer TDD when practical: failing test → minimal fix → refactor.
- Major irreversible decisions → new ADR ([write-adr](../write-adr/SKILL.md)).
- New or clarified domain terms → [CONTEXT.md](../../../CONTEXT.md).

## Verification

- Define the success check before coding.
- Run the smallest validation that proves the change.
- If you cannot run a check, say why and what remains unverified.

## After the change

- Update [README.md](../../../README.md) index if you added agent-discoverable artifacts.
- Remove only code/imports your change made unused.
