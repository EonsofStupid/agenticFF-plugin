# agenticFF-plugin

Native **Grok Bot** plugin that assigns bots to local projects with `.ai/` folders and shows an interactive MCP App card.

## Quickstart (dabo / Local Connector)

```bash
npm install
npm run build
npm start
```

Server listens on **`http://127.0.0.1:4311/mcp`** (health: `http://127.0.0.1:4311/healthz`).

### Add as a Grok Bot Local Connector

1. On the `dabo` desktop app: **Connect apps → Add a custom connector**
2. Name: `agenticff`
3. URL: `http://127.0.0.1:4311/mcp`
4. In a personal chat: ask the bot to show its project assignment

Optional env for local project roots:

```bash
# Windows-style root example
set AGENTICFF_PROJECT_ROOTS=D:\.localdev

# POSIX
export AGENTICFF_PROJECT_ROOTS="$HOME/.localdev;/path/to/more"
```

Assignments persist in `AGENTICFF_REGISTRY_PATH` (default `~/.agenticff/bot-assignments.json`).

## Scripts

| Script | What it does |
| --- | --- |
| `npm run build` | Build single-file UI + compile server |
| `npm run typecheck` | `tsc --noEmit` + UI `svelte-check` |
| `npm test` | Vitest: discovery, assignments, MCP HTTP |
| `npm start` | Run Streamable HTTP MCP server |

## Layout

```text
.cursor-plugin/plugin.json   # Grok Bot plugin manifest
mcp.json                     # Local Streamable HTTP connector URL
skills/                      # When/how to use assignment tools
server/                      # TypeScript MCP server
ui/                          # Svelte 5 + SvelteKit $lib → ui:// HTML
.ai/ + AGENTS.md             # Agnostic Agent Alpha taxonomy
```

UI bundle output: `dist/ui/bot-assignment.html` (served as `ui://agenticff/bot-assignment.html`).

## Model tool

- `show_bot_assignment` — structured assignment + interactive card

## App-only tools

- `list_ai_projects` (`readOnlyHint`)
- `assign_bot_project`
- `reset_bot_generalist`
