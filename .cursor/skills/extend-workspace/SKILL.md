---
name: extend-workspace
description: >-
  Add skills, rules, templates, or index entries to the Immerse agentic
  workspace. Use when scaffolding new agent-facing artifacts or growing project
  documentation structure.
---

# Extend Workspace

## Before adding anything

Ask: will a future agent need to **discover** this without being told? If yes, it belongs in the indexed workspace. If no, keep it local to the feature.

## Add a skill

1. Create `.cursor/skills/{name}/SKILL.md` from [docs/templates/SKILL.md](../../../docs/templates/SKILL.md).
2. Frontmatter: `name` (lowercase-hyphens), `description` (third person + trigger terms).
3. Keep SKILL.md under 500 lines; link reference files one level deep.
4. Add a row to [README.md](../../../README.md) **Project skills** table.

## Add a rule

1. Create `.cursor/rules/{name}.mdc` from [docs/templates/rule.mdc](../../../docs/templates/rule.mdc).
2. Set `alwaysApply` or `globs` — one concern per rule.
3. Add a row to [README.md](../../../README.md) **Cursor rules** table.

## Add an ADR

Use [write-adr](../write-adr/SKILL.md).

## Add domain terms

Update [CONTEXT.md](../../../CONTEXT.md) per [docs/CONTEXT-FORMAT.md](../../../docs/CONTEXT-FORMAT.md).

## Add application code

- Place under `src/` (create when stack is chosen).
- Do not duplicate agent instructions in `src/` — link to root docs.
- If the new area introduces a **bounded context**, consider `CONTEXT-MAP.md` per CONTEXT-FORMAT.

## Checklist

- [ ] README index updated
- [ ] AGENTS.md cross-links if read order changes
- [ ] Template used for new artifact type
- [ ] No duplicate guidance across skill and rule (rules = always/glob; skills = workflows)
