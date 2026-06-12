# CONTEXT.md Format

## Structure

```md
# {Context Name}

{One or two sentence description of what this context is and why it exists.}

## Language

**Term**:
{A one or two sentence description}
_Avoid_: alias1, alias2
```

## Rules

- **Be opinionated.** Pick one canonical term; list aliases under _Avoid_.
- **Keep definitions tight.** What it IS, not what it does.
- **Domain only.** General programming concepts do not belong here.
- **No implementation.** Glossary only — not a spec or scratch pad.
- **Update inline** when terms are resolved in design sessions.
- **Example dialogue** once enough terms exist — a short dev/expert exchange showing how terms interact.

## Single vs multi-context

**Single context (default):** one `CONTEXT.md` at repo root.

**Multiple contexts:** add `CONTEXT-MAP.md` at root listing contexts, paths, and relationships. Each context gets its own `CONTEXT.md`.
