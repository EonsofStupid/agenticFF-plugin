<script lang="ts">
  interface Taxonomy {
    docs: boolean;
    instructions: boolean;
    boundaries: boolean;
    notes: boolean;
    projectJson: boolean;
    agentsMd: boolean;
  }

  interface Props {
    taxonomy: Taxonomy | null;
  }

  let { taxonomy }: Props = $props();

  const rows = [
    { key: "agentsMd", label: "AGENTS.md" },
    { key: "projectJson", label: "project.json" },
    { key: "docs", label: "docs/" },
    { key: "instructions", label: "instructions/" },
    { key: "boundaries", label: "boundaries/" },
    { key: "notes", label: "notes/" },
  ] as const;
</script>

{#if !taxonomy}
  <p class="empty">No taxonomy to inspect in Generalist mode.</p>
{:else}
  <ul class="grid" aria-label=".ai taxonomy health">
    {#each rows as row (row.key)}
      <li class={taxonomy[row.key] ? "ok" : "missing"}>
        <span class="mark" aria-hidden="true">{taxonomy[row.key] ? "✓" : "–"}</span>
        <span>{row.label}</span>
      </li>
    {/each}
  </ul>
{/if}

<style>
  .grid {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.4rem 0.75rem;
  }

  li {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    font-size: 0.85rem;
  }

  .ok {
    color: var(--aff-ok, #1f7a4d);
  }

  .missing {
    color: var(--aff-warn, #9a6700);
  }

  .mark {
    width: 1rem;
    text-align: center;
    font-weight: 700;
  }

  .empty {
    margin: 0;
    color: var(--aff-muted, #5c6670);
    font-size: 0.9rem;
  }
</style>
