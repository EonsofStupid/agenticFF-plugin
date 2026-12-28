# Grok Bot Local Connector (dabo)

1. Build and start the server on the machine that holds your projects:

```bash
npm install
npm run build
npm start
```

Confirm `http://127.0.0.1:4311/healthz` returns OK and MCP is at `http://127.0.0.1:4311/mcp`.

2. In the Grok Bot **desktop** app on `dabo`:
   - Open **Connect apps**
   - Choose **Add a custom connector**
   - Name it `agenticff`
   - Use the localhost Streamable HTTP URL: `http://127.0.0.1:4311/mcp`
   - Prefer ask-before-calling permissions while testing

3. In a personal chat, ask the bot to show its project assignment. It should call `show_bot_assignment` and render the interactive card.

4. Optional: install this repo as a local plugin under `~/.cursor/plugins/local/` so the skill loads automatically, still pointing `mcp.json` at the same localhost URL.
