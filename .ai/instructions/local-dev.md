# Local development

```bash
npm install
npm run build
npm run typecheck
npm test
npm start
```

## Useful env vars

| Variable | Purpose | Default |
| --- | --- | --- |
| `AGENTICFF_HOST` | Bind host | `127.0.0.1` |
| `AGENTICFF_PORT` / `PORT` | Bind port | `4311` |
| `AGENTICFF_MCP_PATH` | MCP path | `/mcp` |
| `AGENTICFF_PROJECT_ROOTS` | `;` / `,` separated project roots | `~/.localdev`, `D:/.localdev`, `cwd` |
| `AGENTICFF_REGISTRY_PATH` | Bot assignment JSON | `~/.agenticff/bot-assignments.json` |
| `AGENTICFF_UI_BUNDLE` | Path to compiled HTML | `dist/ui/bot-assignment.html` |
| `AGENTICFF_MCP_URL` | URL written into plugin `mcp.json` expansion | `http://127.0.0.1:4311/mcp` |

On the `dabo` workstation, point roots at your local project tree (for example `D:\.localdev`) and keep the server listening on `127.0.0.1:4311`.
