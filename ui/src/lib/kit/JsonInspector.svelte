<script lang="ts">
  interface Props {
    value: unknown;
    label?: string;
    open?: boolean;
  }

  let { value, label = "JSON", open = true }: Props = $props();

  const text = $derived(JSON.stringify(value, null, 2));
</script>

<details class="inspector" {open}>
  <summary>{label}</summary>
  <pre><code>{text}</code></pre>
</details>

<style>
  .inspector {
    border: 1px solid var(--kit-border);
    border-radius: calc(var(--kit-radius) - 0.1rem);
    background: color-mix(in srgb, var(--kit-ink) 4%, var(--kit-panel));
    overflow: hidden;
  }

  summary {
    cursor: pointer;
    padding: 0.45rem 0.65rem;
    font-size: 0.78rem;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--kit-muted);
    user-select: none;
  }

  pre {
    margin: 0;
    padding: 0.55rem 0.7rem 0.75rem;
    overflow: auto;
    max-height: 18rem;
    font-family: var(--kit-mono);
    font-size: 0.78rem;
    line-height: 1.4;
  }
</style>
