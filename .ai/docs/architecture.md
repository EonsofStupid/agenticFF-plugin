# Architecture

## Packages in this repo

| Area | Path | Role |
| --- | --- | --- |
| Plugin packaging | `.cursor-plugin/`, `mcp.json`, `skills/` | Grok Bot / Cursor plugin manifest and skills |
| MCP server | `server/` | Streamable HTTP MCP (`tools/*`, `resources/read` for `ui://`) |
| Kit primitives | `ui/src/lib/kit/` | Owned Svelte 5 UI primitives + tokens |
| A2UI layer | `ui/src/lib/a2ui/` | A2UI 1.0 surface store/renderer + Clyffy interceptor adapter |
| Examples Lab | `ui/src/lib/examples/` | 10 interactive demos + lab shell |
| Agent taxonomy | `AGENTS.md`, `.ai/` | Canonical instructions with warp links |

## Server modules

- `server/config/` — env (`AGENTICFF_PROJECT_ROOTS`, `AGENTICFF_REGISTRY_PATH`, ports, UI bundle paths)
- `server/registry/` — discover `<root>/<project>/.ai/` and persist bot assignments
- `server/tools/` — `show_bot_assignment`, `show_examples_lab`, plus app-only assign/list/reset tools
- `server/resources/` — serves `bot-assignment.html` and `examples-lab.html`
- `server/http/` — Express Streamable HTTP transport

## UI modules

- `ui/src/lib/bridge/` — MCP App postMessage / JSON-RPC bridge
- `ui/src/lib/kit/` — semantic primitives used by features and A2UI catalogs
- `ui/src/lib/a2ui/` — declarative surfaces + `clyffy.interceptor.a2ui.v1`
- `ui/src/lib/examples/` — Examples Lab registry + demos
- `ui/src/lib/features/<name>/` — production MCP App feature modules (e.g. bot-assignment)

Add a future UI module by creating `ui/src/lib/features/<feature>/` (or an Examples Lab entry), registering a tool + `ui://` resource, and adding a Vite HTML entry built with `INPUT=<file>.html`.
