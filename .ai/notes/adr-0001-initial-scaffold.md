# ADR-0001 — Initial scaffold

## Decision

Ship agenticFF as a native Grok Bot plugin with:

- `.cursor-plugin/plugin.json` packaging
- a local Streamable HTTP MCP server (not stdio) so MCP Apps can render
- Svelte 5 feature modules under a SvelteKit-style `$lib` tree, bundled to one HTML file
- Agnostic Agent Alpha `.ai/` + root `AGENTS.md` conventions for this repo

## Why

Interactive `ui://` cards require Streamable HTTP. Local Connectors on the desktop can reach `127.0.0.1`, which matches the `dabo` workflow of scanning local project roots such as `D:\.localdev`.

## Consequences

- stdio-only packaging is intentionally out of scope for the interactive card
- UI builds must stay single-file; multi-route SvelteKit hosting is reserved for future non-MCP surfaces
- assignment state is local JSON, not a cloud service
