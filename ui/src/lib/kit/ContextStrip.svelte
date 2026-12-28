<script lang="ts">
  interface Props {
    items: Array<{ label: string; value: string }>;
  }

  let { items }: Props = $props();
</script>

<dl class="strip" aria-label="Context">
  {#each items as item (item.label)}
    <div class="item">
      <dt>{item.label}</dt>
      <dd>{item.value}</dd>
    </div>
  {/each}
</dl>

<style>
  .strip {
    display: flex;
    flex-wrap: wrap;
    gap: 0.55rem 1rem;
    margin: 0;
    padding: 0.55rem 0.65rem;
    border-radius: calc(var(--kit-radius) - 0.15rem);
    border: 1px solid var(--kit-border);
    background: color-mix(in srgb, var(--kit-ink) 4%, transparent);
  }

  .item {
    min-width: 7rem;
  }

  dt {
    margin: 0;
    font-size: 0.68rem;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--kit-muted);
  }

  dd {
    margin: 0.15rem 0 0;
    font-size: 0.88rem;
    word-break: break-word;
  }
</style>
