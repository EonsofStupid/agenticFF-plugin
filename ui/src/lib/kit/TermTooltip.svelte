<script lang="ts">
  interface Props {
    term: string;
    definition: string;
  }

  let { term, definition }: Props = $props();
  let open = $state(false);
</script>

<span class="wrap">
  <button
    type="button"
    class="term"
    aria-expanded={open}
    aria-describedby={open ? `tip-${term}` : undefined}
    onmouseenter={() => (open = true)}
    onmouseleave={() => (open = false)}
    onfocus={() => (open = true)}
    onblur={() => (open = false)}
  >
    {term}
  </button>
  {#if open}
    <span class="tip" role="tooltip" id={`tip-${term}`}>{definition}</span>
  {/if}
</span>

<style>
  .wrap {
    position: relative;
    display: inline-flex;
  }

  .term {
    border: none;
    background: transparent;
    color: var(--kit-accent);
    text-decoration: underline dotted;
    cursor: help;
    padding: 0;
    font: inherit;
  }

  .tip {
    position: absolute;
    z-index: 5;
    left: 0;
    top: calc(100% + 0.3rem);
    min-width: 12rem;
    max-width: 18rem;
    padding: 0.45rem 0.55rem;
    border-radius: 0.4rem;
    border: 1px solid var(--kit-border);
    background: var(--kit-panel);
    color: var(--kit-ink);
    font-size: 0.8rem;
    line-height: 1.35;
    box-shadow: 0 8px 24px color-mix(in srgb, #000 18%, transparent);
  }
</style>
