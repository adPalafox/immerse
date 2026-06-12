# Agent Instructions

This repository is structured for agent-assisted development. Follow these instructions on every task.

## Read order

1. **[README.md](README.md)** — routing index: what to read for your task type
2. **[CONTEXT.md](CONTEXT.md)** — domain glossary (when the task touches product concepts)
3. **Relevant ADRs** in [docs/adr/](docs/adr/) — before architecture, persistence, integration, or boundary changes
4. **Relevant skills** in [.cursor/skills/](.cursor/skills/) — invoke by name when the task matches their description
5. **Relevant rules** in [.cursor/rules/](.cursor/rules/) — applied automatically by file scope

Do not read everything. Use the README index to load only what the task needs.

## Working rules

- Keep changes inside the requested scope unless the task explicitly expands it.
- State assumptions when ambiguous. Ask instead of guessing when the difference matters.
- Prefer the simplest implementation that meets the request.
- Make surgical edits. Do not refactor unrelated code.
- When a decision is hard to reverse, surprising without context, and the result of a real trade-off, add an ADR (see [write-adr](.cursor/skills/write-adr/SKILL.md) skill).
- When introducing or clarifying domain terms, update [CONTEXT.md](CONTEXT.md).
- Define the success check before coding. Run the smallest relevant validation that proves the change works.

## Adding to the workspace

When you add features, skills, rules, or documentation:

- Update [README.md](README.md) index entries so future agents can find them
- Add ADRs for major decisions (use [docs/templates/adr.md](docs/templates/adr.md))
- Add project skills under `.cursor/skills/` (use [docs/templates/SKILL.md](docs/templates/SKILL.md))
- Add rules under `.cursor/rules/` (use [docs/templates/rule.mdc](docs/templates/rule.mdc))

Use the [extend-workspace](.cursor/skills/extend-workspace/SKILL.md) skill when scaffolding new agent-facing artifacts.

## Handoffs

When ending a session with unfinished work, produce a concise handoff: goal, current state, blockers, next steps, and paths to relevant docs/ADRs. Do not duplicate content already in committed artifacts.
