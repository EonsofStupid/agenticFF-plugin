# agenticFF-plugin

Native Grok Bot plugin that assigns bots to local projects with `.ai/` folders and renders an interactive MCP App card over Streamable HTTP.

## Canonical sources

This file is the single instruction entrypoint. Details live under `.ai/` — follow the taxonomy links; do not duplicate essays into `CLAUDE.md` / `GEMINI.md`.

### Docs

- [.ai/docs/architecture.md](.ai/docs/architecture.md) — packaging, server, UI, and MCP App flow
- [.ai/docs/stack.md](.ai/docs/stack.md) — runtime and build stack

### Instructions

- [.ai/instructions/local-dev.md](.ai/instructions/local-dev.md) — install, build, test, run on `dabo`
- [.ai/instructions/local-connector.md](.ai/instructions/local-connector.md) — add the Streamable HTTP server as a Grok Bot Local Connector

### Boundaries

- [.ai/boundaries/invariants.md](.ai/boundaries/invariants.md) — hypermodular layout, single-file `ui://` output, no duplicated agent essays

### Notes

- [.ai/notes/adr-0001-initial-scaffold.md](.ai/notes/adr-0001-initial-scaffold.md) — initial architectural decisions

### Project metadata

- [.ai/project.json](.ai/project.json)

## Quick mental model

1. Plugin manifest: `.cursor-plugin/plugin.json` + root `mcp.json` + `skills/`.
2. Server (`server/`): Streamable HTTP MCP at `http://127.0.0.1:4311/mcp`.
3. UI (`ui/`): Svelte 5 + SvelteKit `$lib` modules bundled to one `ui://agenticff/bot-assignment.html`.
4. Assignments persist in `AGENTICFF_REGISTRY_PATH` (default `~/.agenticff/bot-assignments.json`).
5. Unassigned bots are **Generalist**.
