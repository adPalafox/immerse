# Agentic workspace structure

Immerse is built with coding agents as first-class collaborators. We organize agent context in `.cursor/skills/`, `.cursor/rules/`, `AGENTS.md`, `CONTEXT.md`, and `docs/adr/` rather than relying on ad-hoc prompts. Application code will live under `src/` when a stack is chosen; agent-facing docs stay at the repo root and in `docs/` so they are discoverable without spelunking.

## Status

accepted

## Consequences

- New major decisions get ADRs; new domain terms get `CONTEXT.md` entries
- The README index must be updated when agent-facing artifacts are added
