<script lang="ts">
  interface Props {
    label: string;
    tone?: "ok" | "warn" | "muted" | "accent" | "danger";
  }

  let { label, tone = "muted" }: Props = $props();
</script>

<span class="pill tone-{tone}">{label}</span>

<style>
  .pill {
    display: inline-flex;
    align-items: center;
    padding: 0.18rem 0.55rem;
    border-radius: 999px;
    font-size: 0.74rem;
    font-weight: 650;
    letter-spacing: 0.02em;
    border: 1px solid color-mix(in srgb, currentColor 28%, transparent);
    background: color-mix(in srgb, currentColor 12%, transparent);
  }

  .tone-ok {
    color: var(--kit-ok);
  }
  .tone-warn {
    color: var(--kit-warn);
  }
  .tone-muted {
    color: var(--kit-muted);
  }
  .tone-accent {
    color: var(--kit-accent);
  }
  .tone-danger {
    color: var(--kit-danger);
  }
</style>
