<script lang="ts">
  interface Props {
    options: string[];
    value?: string | null;
    multi?: boolean;
    values?: string[];
    onSelect?: (value: string) => void;
    onChange?: (values: string[]) => void;
    name?: string;
  }

  let {
    options,
    value = null,
    multi = false,
    values = [],
    onSelect,
    onChange,
    name = "chips",
  }: Props = $props();

  function selected(option: string): boolean {
    return multi ? values.includes(option) : value === option;
  }

  function toggle(option: string): void {
    if (multi) {
      const next = values.includes(option)
        ? values.filter((entry) => entry !== option)
        : [...values, option];
      onChange?.(next);
      return;
    }
    onSelect?.(option);
  }
</script>

<div class="chips" role="group" aria-label={name}>
  {#each options as option (option)}
    <button
      type="button"
      class={["chip", selected(option) && "active"]}
      aria-pressed={selected(option)}
      onclick={() => toggle(option)}
    >
      {option}
    </button>
  {/each}
</div>

<style>
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
  }

  .chip {
    border: 1px solid var(--kit-border);
    background: transparent;
    color: var(--kit-ink);
    border-radius: 999px;
    padding: 0.35rem 0.7rem;
    cursor: pointer;
    font-size: 0.82rem;
  }

  .chip:hover {
    border-color: color-mix(in srgb, var(--kit-accent) 55%, var(--kit-border));
  }

  .chip:focus-visible {
    outline: 2px solid var(--kit-accent);
    outline-offset: 2px;
  }

  .chip.active {
    background: var(--kit-accent);
    border-color: var(--kit-accent);
    color: var(--kit-accent-ink);
  }
</style>
