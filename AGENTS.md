# agenticFF-plugin

Native Grok Bot plugin that assigns bots to local projects with `.ai/` folders and renders interactive MCP Apps over Streamable HTTP — including an Examples Lab for kit + A2UI patterns.

## Canonical sources

This file is the single instruction entrypoint. Details live under `.ai/` — follow the taxonomy links; do not duplicate essays into `CLAUDE.md` / `GEMINI.md`.

### Docs

- [.ai/docs/architecture.md](.ai/docs/architecture.md) — packaging, server, UI layers, MCP App flow
- [.ai/docs/stack.md](.ai/docs/stack.md) — runtime and build stack

### Instructions

- [.ai/instructions/local-dev.md](.ai/instructions/local-dev.md) — install, build, test, `npm run dev` Examples Lab
- [.ai/instructions/local-connector.md](.ai/instructions/local-connector.md) — Streamable HTTP Local Connector on `dabo`

### Boundaries

- [.ai/boundaries/invariants.md](.ai/boundaries/invariants.md) — hypermodular layout, single-file `ui://` output, kit/a2ui/examples taxonomy

### Notes

- [.ai/notes/adr-0001-initial-scaffold.md](.ai/notes/adr-0001-initial-scaffold.md) — initial packaging decisions
- [.ai/notes/adr-0002-ui-kit-a2ui.md](.ai/notes/adr-0002-ui-kit-a2ui.md) — two-layer kit + A2UI + Examples Lab

### Project metadata

- [.ai/project.json](.ai/project.json)

## Quick mental model

1. Plugin: `.cursor-plugin/plugin.json` + `mcp.json` + `skills/`.
2. Server (`server/`): Streamable HTTP at `http://127.0.0.1:4311/mcp`.
3. UI layers (`ui/src/lib/`):
   - [`kit/`](ui/src/lib/kit/) — owned Svelte 5 primitives
   - [`a2ui/`](ui/src/lib/a2ui/) — A2UI 1.0 surface store + `clyffy.interceptor.a2ui.v1` adapter
   - [`examples/`](ui/src/lib/examples/) — 10 interactive Examples Lab demos
4. MCP Apps: `ui://agenticff/bot-assignment.html` and `ui://agenticff/examples-lab.html`.
5. Unassigned bots are **Generalist**.

## Local Examples Lab

```bash
npm install
npm run dev
```

Opens the interactive lab at Vite (`/examples-lab.html`) with zero extra config.
