# README as agent reading index

The root README is a routing table, not a product pitch. Agents should read `AGENTS.md` plus only the rows relevant to their task type (domain glossary, ADRs, skills) instead of loading the full repository. Detailed content lives in linked files; the README stays a scannable index with one-line entries.

## Status

accepted

## Considered Options

- **AGENTS.md only** — rejected; humans and tools often open README first
- **Separate AGENT-INDEX.md** — rejected; splits discovery across two entry points
- **README index + deep links** — chosen; single front door, minimal token cost

## Consequences

- Any new skill, rule, ADR, or key doc needs a README table row
- Long-form content must not be inlined in README
