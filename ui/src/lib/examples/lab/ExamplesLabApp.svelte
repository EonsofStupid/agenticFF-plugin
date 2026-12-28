<script lang="ts">
  import {
    exampleCategories,
    examples,
    type ExampleActionDetail,
    type ExampleCategory,
  } from "../registry";
  import { JsonInspector } from "$lib/kit";
  import "$lib/kit/tokens.css";
  import "./examples-lab.css";

  let categoryFilter = $state<ExampleCategory | "all">("all");
  let selectedId = $state(examples[0]?.id ?? "");
  let showActionInspector = $state(true);
  let lastAction = $state<ExampleActionDetail | null>(null);

  const filtered = $derived(
    categoryFilter === "all"
      ? examples
      : examples.filter((entry) => entry.category === categoryFilter),
  );

  const selected = $derived(
    filtered.find((entry) => entry.id === selectedId) ?? filtered[0] ?? examples[0],
  );

  const SelectedExample = $derived(selected?.component);

  function handleAction(detail: ExampleActionDetail): void {
    lastAction = detail;
  }

  function selectExample(id: string): void {
    selectedId = id;
    lastAction = null;
  }

  $effect(() => {
    if (!filtered.some((entry) => entry.id === selectedId) && filtered[0]) {
      selectedId = filtered[0].id;
    }
  });
</script>

<div class="examples-lab">
  <header class="examples-lab__header">
    <h1>Examples lab</h1>
    <p>
      Interactive Svelte demos for assignment, interceptor hydration, A2UI streaming, taxonomy,
      safety gates, and MCP bridge patterns. Actions emit structured JSON for inspection.
    </p>
  </header>

  <div class="examples-lab__layout">
    <aside class="examples-lab__sidebar" aria-label="Example picker">
      <div class="examples-lab__filters" role="group" aria-label="Category filter">
        <button
          type="button"
          class={["examples-lab__filter", categoryFilter === "all" && "active"]}
          onclick={() => (categoryFilter = "all")}
        >
          all
        </button>
        {#each exampleCategories as category (category)}
          <button
            type="button"
            class={["examples-lab__filter", categoryFilter === category && "active"]}
            onclick={() => (categoryFilter = category)}
          >
            {category}
          </button>
        {/each}
      </div>

      <ul class="examples-lab__list">
        {#each filtered as entry (entry.id)}
          <li>
            <button
              type="button"
              class={["examples-lab__item", entry.id === selected?.id && "active"]}
              onclick={() => selectExample(entry.id)}
            >
              <span class="examples-lab__item-title">{entry.title}</span>
              <span class="examples-lab__item-summary">{entry.summary}</span>
            </button>
          </li>
        {/each}
      </ul>
    </aside>

    <main class="examples-lab__stage">
      <div class="examples-lab__toolbar">
        <span class="examples-lab__toggle">
          <input
            id="action-inspector"
            type="checkbox"
            bind:checked={showActionInspector}
          />
          <label for="action-inspector">Show last action JSON</label>
        </span>
      </div>

      {#if SelectedExample && selected}
        <SelectedExample onAction={handleAction} />
      {/if}

      {#if showActionInspector}
        <div class="examples-lab__inspector">
          <JsonInspector
            label="Last onAction payload"
            value={lastAction ?? { hint: "Interact with the demo to emit JSON." }}
          />
        </div>
      {/if}
    </main>
  </div>
</div>