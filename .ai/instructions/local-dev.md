# Local development

```bash
npm install
npm run build
npm run typecheck
npm test
npm start
```

## Examples Lab (dabo)

```bash
npm run dev
```

Vite opens `/examples-lab.html` with the interactive 10-example lab. No extra env vars required for the lab itself.

## Useful env vars

| Variable | Purpose | Default |
| --- | --- | --- |
| `AGENTICFF_HOST` | Bind host | `127.0.0.1` |
| `AGENTICFF_PORT` / `PORT` | Bind port | `4311` |
| `AGENTICFF_MCP_PATH` | MCP path | `/mcp` |
| `AGENTICFF_PROJECT_ROOTS` | `;` / `,` separated project roots | `~/.localdev`, `D:/.localdev`, `cwd` |
| `AGENTICFF_REGISTRY_PATH` | Bot assignment JSON | `~/.agenticff/bot-assignments.json` |
| `AGENTICFF_UI_BUNDLE` | Bot assignment HTML | `dist/ui/bot-assignment.html` |
| `AGENTICFF_EXAMPLES_LAB_BUNDLE` | Examples Lab HTML | `dist/ui/examples-lab.html` |
| `AGENTICFF_MCP_URL` | Plugin connector URL variable | `http://127.0.0.1:4311/mcp` |

UI production builds emit both single-file bundles via:

```bash
INPUT=bot-assignment.html vite build
INPUT=examples-lab.html vite build
```
