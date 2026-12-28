<script lang="ts">
  import type { Snippet } from "svelte";

  interface Props {
    title?: string;
    eyebrow?: string;
    children?: Snippet;
  }

  let { title, eyebrow, children }: Props = $props();
</script>

<section class="surface">
  {#if eyebrow || title}
    <header class="head">
      {#if eyebrow}<p class="eyebrow">{eyebrow}</p>{/if}
      {#if title}<h2 class="title">{title}</h2>{/if}
    </header>
  {/if}
  <div class="body">
    {@render children?.()}
  </div>
</section>

<style>
  .surface {
    border: 1px solid var(--kit-border);
    border-radius: var(--kit-radius);
    background:
      linear-gradient(
        160deg,
        color-mix(in srgb, var(--kit-accent) 8%, var(--kit-panel)),
        var(--kit-panel) 40%
      );
    color: var(--kit-ink);
    padding: 0.9rem 1rem 1rem;
  }

  .head {
    margin-bottom: 0.7rem;
  }

  .eyebrow {
    margin: 0 0 0.2rem;
    font-size: 0.72rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--kit-muted);
  }

  .title {
    margin: 0;
    font-size: 1.05rem;
    letter-spacing: -0.02em;
  }

  .body {
    display: grid;
    gap: var(--kit-gap);
  }
</style>
