# Immerse — Living Balcony View

Immersive web app that turns scenic balcony photos into living, shareable views. Built with **Vite + React + TypeScript**.

| Route | Purpose |
|-------|---------|
| `/` | Public gallery / landing |
| `/scene/:id` | Full-screen immersive viewer |
| `/manage` | Scene library and resource manager |

**Run locally:** `npm install` → `npm run dev` → open the URL shown in the terminal.

**Add scenes:** [docs/SCENES.md](docs/SCENES.md)

---

Agent-oriented workspace index below — for humans and coding agents loading task context.

## Quick start for agents

| Task type | Read first | Then |
|-----------|------------|------|
| Any non-trivial change | [AGENTS.md](AGENTS.md) | Route via table below |
| Domain / product logic | [CONTEXT.md](CONTEXT.md) | Code in `src/` (when present) |
| Architecture or boundaries | [docs/adr/](docs/adr/) | Relevant ADRs only |
| New feature or module | [CONTEXT.md](CONTEXT.md) + nearest ADR | [extend-workspace](.cursor/skills/extend-workspace/SKILL.md) if adding agent artifacts |
| Bug fix | Affected code + tests | ADR only if fix reveals a violated assumption |
| Documentation only | This file + target doc | [docs/CONTEXT-FORMAT.md](docs/CONTEXT-FORMAT.md) or [docs/ADR-FORMAT.md](docs/ADR-FORMAT.md) |
| Planning / design review | [CONTEXT.md](CONTEXT.md) + ADRs | [grill-with-docs](.cursor/skills/grill-with-docs/SKILL.md) skill |
| Session handoff | Open PRs, ADRs, `CONTEXT.md` | Summarize delta; link paths, don't paste |

**Default read set for most tasks:** `AGENTS.md` → task row above → code. Skip ADRs unless the task touches a documented decision area.

---

## Document map

| Path | Purpose | Read when |
|------|---------|-----------|
| [AGENTS.md](AGENTS.md) | Operating rules for all agent work | Start of every session |
| [CONTEXT.md](CONTEXT.md) | Domain glossary — canonical product language | Product terms, UX copy, business rules |
| [docs/adr/](docs/adr/) | Architecture Decision Records | Structural, tech, or boundary changes |
| [docs/ADR-FORMAT.md](docs/ADR-FORMAT.md) | How to write ADRs | Creating or reviewing an ADR |
| [docs/CONTEXT-FORMAT.md](docs/CONTEXT-FORMAT.md) | How to maintain the glossary | Adding or editing domain terms |
| [docs/SCENES.md](docs/SCENES.md) | Adding scenes and assets | New scenic content or resources |
| [docs/templates/](docs/templates/) | Scaffolds for skills, rules, ADRs | Creating new agent-facing files |
| [.cursor/rules/](.cursor/rules/) | Persistent Cursor rules | Auto-applied by file pattern |
| [.cursor/skills/](.cursor/skills/) | Project-local agent skills | Task matches skill description |

---

## Architecture decisions (ADRs)

| ADR | Title | Status |
|-----|-------|--------|
| [0001](docs/adr/0001-agentic-workspace-structure.md) | Agentic workspace structure | accepted |
| [0002](docs/adr/0002-readme-as-agent-index.md) | README as agent reading index | accepted |

Full list and template: [docs/adr/README.md](docs/adr/README.md)

---

## Project skills

Invoke by name when the task matches. Descriptions are in each skill's frontmatter.

| Skill | Use when |
|-------|----------|
| [project-guidelines](.cursor/skills/project-guidelines/SKILL.md) | Any work in this repo — read-first checklist and working rules |
| [onboard-task](.cursor/skills/onboard-task/SKILL.md) | Starting a new task — minimal context loading |
| [write-adr](.cursor/skills/write-adr/SKILL.md) | Recording a major, hard-to-reverse decision |
| [extend-workspace](.cursor/skills/extend-workspace/SKILL.md) | Adding skills, rules, templates, or index entries |
| [grill-with-docs](.cursor/skills/grill-with-docs/SKILL.md) | Stress-testing a plan against domain language and ADRs |

---

## Cursor rules

| Rule | Scope |
|------|-------|
| [core.mdc](.cursor/rules/core.mdc) | Always — scope, simplicity, verification |
| [documentation.mdc](.cursor/rules/documentation.mdc) | `**/*.md`, `**/*.mdc`, `docs/**` |

---

## Repository layout

```
immerse/
├── AGENTS.md              # Agent operating instructions
├── CONTEXT.md             # Domain glossary
├── README.md              # This index
├── docs/
│   ├── adr/               # Architecture decisions
│   ├── templates/         # Scaffolds for agent artifacts
│   ├── ADR-FORMAT.md
│   └── CONTEXT-FORMAT.md
├── .cursor/
│   ├── rules/             # Cursor rules
│   └── skills/            # Project skills
└── src/                   # Application code (add when stack is chosen)
```

---

## Maintaining this index

When you add a document, skill, rule, or ADR that future agents should discover:

1. Add a row to the relevant table above (or create a new table if needed).
2. Cross-link from [AGENTS.md](AGENTS.md) if it changes default read order.
3. For ADRs, update the ADR table and [docs/adr/README.md](docs/adr/README.md).

Keep entries one line each — detail lives in the linked file.
