# Architecture

## Packages in this repo

| Area | Path | Role |
| --- | --- | --- |
| Plugin packaging | `.cursor-plugin/`, `mcp.json`, `skills/` | Grok Bot / Cursor plugin manifest and skills |
| MCP server | `server/` | Streamable HTTP MCP (`tools/*`, `resources/read` for `ui://`) |
| Interactive UI | `ui/` | Svelte 5 feature modules → single-file MCP App HTML |
| Agent taxonomy | `AGENTS.md`, `.ai/` | Canonical instructions with warp links |

## Server modules

- `server/config/` — env (`AGENTICFF_PROJECT_ROOTS`, `AGENTICFF_REGISTRY_PATH`, port/host)
- `server/registry/` — discover `<root>/<project>/.ai/` and persist bot assignments
- `server/tools/` — `show_bot_assignment` plus app-only assign/list/reset tools
- `server/resources/` — serves compiled `ui://agenticff/bot-assignment.html`
- `server/http/` — Express Streamable HTTP transport

## UI modules

- `ui/src/lib/bridge/` — MCP App postMessage / JSON-RPC bridge
- `ui/src/lib/components/` — reusable primitives
- `ui/src/lib/features/<name>/` — one feature folder per interactive module

Add a future UI module by creating `ui/src/lib/features/<feature>/`, registering a tool + `ui://` resource on the server, and adding a single-file Vite HTML entry.
