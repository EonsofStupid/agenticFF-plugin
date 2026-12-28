---
name: inspect-bot-project
description: Inspect or update a Grok Bot's assigned local project and its .ai/ folder. Use when the user asks which project a bot owns, wants to assign a bot to a project, reset it to Generalist, or check AGENTS.md / .ai taxonomy health.
---

# Inspect or update bot project assignment

Use the **agenticff** Local Connector tools to work with bot ↔ project assignments.

## When to use

- The user asks which project this bot (or another bot) is assigned to.
- The user wants to assign a bot to a discovered project folder that has a `.ai/` directory.
- The user wants to clear an assignment so the bot becomes a **Generalist**.
- The user asks about `.ai/` health (`docs/`, `instructions/`, `boundaries/`, `notes/`, `project.json`) or root `AGENTS.md`.
- The user wants the interactive **Examples Lab** (kit primitives, CoSTAR interceptor, A2UI streamer) — call `show_examples_lab`.

## How to work

1. Call `show_bot_assignment` with the bot id or name. Prefer the interactive card; it links to `ui://agenticff/bot-assignment.html`.
2. Read the structured result: assigned project paths, `.ai/` path, taxonomy health, or an explicit **Generalist** state when unassigned.
3. Do not invent project paths. Discoveries come from configured roots (`AGENTICFF_PROJECT_ROOTS`); each project is `<root>/<projectname>/.ai/`.
4. Prefer the interactive switcher for assign / Generalist changes. App-only tools (`list_ai_projects`, `assign_bot_project`, `reset_bot_generalist`) exist for the card; call them from chat only when the user clearly asks and the connector allows it.
5. After an assignment change, call `show_bot_assignment` again so the card reflects the new state.

## Boundaries

- Unassigned means **Generalist** — never invent a default project.
- Do not modify `.ai/` contents through this plugin; assignment mapping only.
- If the Local Connector is down, say so and point at the README quickstart for `dabo` / localhost `http://127.0.0.1:4311/mcp`.
