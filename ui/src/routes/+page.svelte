<!--
  SvelteKit route shell for local `vite`/Kit workflows.
  The MCP App production bundle uses bot-assignment.html → mcp-app.ts.
-->
<script lang="ts">
  import BotAssignmentApp from "$lib/features/bot-assignment/BotAssignmentApp.svelte";
  import "$lib/features/bot-assignment/bot-assignment.css";
</script>

<BotAssignmentApp />
