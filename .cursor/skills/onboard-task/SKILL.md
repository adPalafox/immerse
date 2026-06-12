---
name: onboard-task
description: >-
  Load minimal context for a new Immerse task. Use at the start of a session or
  when picking up unfamiliar work — routes agents through README instead of
  reading the whole repo.
---

# Onboard Task

## Goal

Reach "enough context to act" with the fewest files read.

## Workflow

1. Read [AGENTS.md](../../../AGENTS.md) (always).
2. Open [README.md](../../../README.md) → **Quick start for agents** table.
3. Pick the row that matches the user's request.
4. Read only the linked files in that row, in order.
5. Search code (`src/` when present) for symbols named in [CONTEXT.md](../../../CONTEXT.md).
6. If the task might contradict a past decision, skim [docs/adr/README.md](../../../docs/adr/README.md) titles — read full ADRs only when relevant.

## Do not

- Read every ADR upfront
- Load all skills
- Explore unrelated directories

## When stuck

- Domain term unclear → [CONTEXT.md](../../../CONTEXT.md) or ask the user
- Structural choice unclear → relevant ADR or offer to write one ([write-adr](../write-adr/SKILL.md))
- Plan needs stress-testing → [grill-with-docs](../grill-with-docs/SKILL.md)

## Handoff note

If continuing prior work, read linked PRs/ADRs/commits by path — do not rely on chat history alone.
