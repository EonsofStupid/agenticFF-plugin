<script lang="ts">
  import type { Snippet } from "svelte";

  interface Props {
    label: string;
    prompt?: string;
    required?: boolean;
    children?: Snippet;
  }

  let { label, prompt, required = false, children }: Props = $props();
</script>

<article class="field" aria-label={label}>
  <header>
    <h3>
      {label}
      {#if required}<span class="req" aria-label="required">*</span>{/if}
    </h3>
    {#if prompt}<p>{prompt}</p>{/if}
  </header>
  <div class="content">
    {@render children?.()}
  </div>
</article>

<style>
  .field {
    border: 1px solid var(--kit-border);
    border-radius: calc(var(--kit-radius) - 0.1rem);
    padding: 0.7rem 0.75rem;
    background: color-mix(in srgb, var(--kit-panel) 88%, transparent);
  }

  header h3 {
    margin: 0;
    font-size: 0.92rem;
  }

  header p {
    margin: 0.25rem 0 0;
    color: var(--kit-muted);
    font-size: 0.85rem;
  }

  .req {
    color: var(--kit-danger);
    margin-left: 0.15rem;
  }

  .content {
    margin-top: 0.55rem;
    display: grid;
    gap: 0.45rem;
  }
</style>
