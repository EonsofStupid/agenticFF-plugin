<script lang="ts">
  interface Props {
    primaryLabel?: string;
    secondaryLabel?: string;
    primaryDisabled?: boolean;
    secondaryDisabled?: boolean;
    onPrimary?: () => void;
    onSecondary?: () => void;
  }

  let {
    primaryLabel = "Confirm",
    secondaryLabel = "Edit",
    primaryDisabled = false,
    secondaryDisabled = false,
    onPrimary,
    onSecondary,
  }: Props = $props();
</script>

<div class="bar" role="group" aria-label="Confirm actions">
  <button
    type="button"
    class="primary"
    disabled={primaryDisabled}
    onclick={() => onPrimary?.()}
  >
    {primaryLabel}
  </button>
  <button
    type="button"
    class="ghost"
    disabled={secondaryDisabled}
    onclick={() => onSecondary?.()}
  >
    {secondaryLabel}
  </button>
</div>

<style>
  .bar {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
  }

  button {
    border-radius: 0.45rem;
    padding: 0.5rem 0.85rem;
    border: 1px solid transparent;
    cursor: pointer;
  }

  button:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }

  button:focus-visible {
    outline: 2px solid var(--kit-accent);
    outline-offset: 2px;
  }

  .primary {
    background: var(--kit-accent);
    color: var(--kit-accent-ink);
  }

  .ghost {
    background: transparent;
    border-color: var(--kit-border);
    color: var(--kit-ink);
  }
</style>
