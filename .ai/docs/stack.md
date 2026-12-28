# Stack

- **Node.js** ≥ 20, TypeScript (NodeNext for server)
- **MCP**: `@modelcontextprotocol/server`, `@modelcontextprotocol/express`, `@modelcontextprotocol/node`, `@modelcontextprotocol/ext-apps`
- **Transport**: Streamable HTTP (stateless), default `http://127.0.0.1:4311/mcp`
- **UI**: Svelte 5 (runes) with SvelteKit `$lib` taxonomy; Vite + `vite-plugin-singlefile` emits one HTML document (`text/html;profile=mcp-app`)
- **Tests**: Vitest (discovery, assignments, MCP HTTP endpoints)
