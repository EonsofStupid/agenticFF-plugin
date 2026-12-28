# Hard invariants

1. **Hypermodular grouping** — keep server code under `server/{config,registry,tools,resources,http}` and UI under `ui/src/lib/{bridge,components,features/<feature>}`. New interactive modules get a new feature folder; do not dump unrelated UI into `bot-assignment/`.
2. **Single-file `ui://` output** — each MCP App resource must ship as one self-contained HTML document under the 8 MiB limit (`text/html;profile=mcp-app`). No external script/CDN dependency for the card runtime in production builds.
3. **No duplicated agent essays** — `AGENTS.md` is canonical; `CLAUDE.md` / `GEMINI.md` only reference it. Detail belongs in `.ai/{docs,instructions,boundaries,notes}`.
4. **Predictable taxonomy** — project roots expose `<root>/<project>/.ai/` with `docs/`, `instructions/`, `boundaries/`, `notes/`, `project.json`, plus root `AGENTS.md`.
5. **Generalist fallback** — missing assignment means Generalist; never invent a project.
6. **App-only mutations** — assign/reset/list tools stay `_meta.ui.visibility: ["app"]` unless a future design explicitly opens them to the model.
