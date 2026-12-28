# Hard invariants

1. **Hypermodular grouping** — keep server code under `server/{config,registry,tools,resources,http}` and UI under `ui/src/lib/{kit,a2ui,bridge,components,features,examples}`. New interactive demos go in `examples/<nn>-<slug>/`; do not dump unrelated UI into `features/bot-assignment/`.
2. **Single-file `ui://` output** — each MCP App resource must ship as one self-contained HTML document under the 8 MiB limit (`text/html;profile=mcp-app`).
3. **Kit before one-offs** — prefer `ui/src/lib/kit/` primitives; A2UI catalogs map onto kit types rather than forking markup.
4. **No duplicated agent essays** — `AGENTS.md` is canonical; `CLAUDE.md` / `GEMINI.md` only reference it. Detail belongs in `.ai/{docs,instructions,boundaries,notes}`.
5. **Predictable taxonomy** — project roots expose `<root>/<project>/.ai/` with `docs/`, `instructions/`, `boundaries/`, `notes/`, `project.json`, plus root `AGENTS.md`.
6. **Generalist fallback** — missing assignment means Generalist; never invent a project.
7. **App-only mutations** — assign/reset/list tools stay `_meta.ui.visibility: ["app"]` unless a future design explicitly opens them to the model.
8. **Interceptor contract** — `clyffy.interceptor.a2ui.v1` payloads must validate against `ui/fixtures/a2ui/interceptor-a2ui.schema.json` before render.
