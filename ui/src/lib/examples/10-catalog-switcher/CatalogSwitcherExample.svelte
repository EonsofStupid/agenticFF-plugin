<script lang="ts">
  import { SurfaceStore, applyA2uiMessage, A2UISurface, getCatalog } from "$lib/a2ui";
  import type { A2uiAgentMessage, CatalogId } from "$lib/a2ui";
  import {
    SurfaceFrame,
    ContextStrip,
    ChipGroup,
    JsonInspector,
    StatusPill,
  } from "$lib/kit";
  import "$lib/kit/tokens.css";

  interface Props {
    onAction?: (detail: { action: string; data: Record<string, unknown> }) => void;
  }

  let { onAction }: Props = $props();

  const catalogOptions: CatalogId[] = [
    "clyffy.basic",
    "clyffy.interceptor",
    "clyffy.infra",
    "clyffy.frontend",
  ];

  let catalogId = $state<CatalogId>("clyffy.basic");
  let tick = $state(0);

  const store = new SurfaceStore();
  const surfaceId = "catalog-switcher-demo";

  const surface = $derived.by(() => {
    tick;
    return store.get(surfaceId);
  });

  const catalog = $derived(getCatalog(catalogId));

  function emit(action: string, data: Record<string, unknown> = {}): void {
    onAction?.({ action, data });
  }

  function seedSurface(id: CatalogId): void {
    const meta = getCatalog(id);
    store.clear();
    tick += 1;
    const message: A2uiAgentMessage = {
      createSurface: {
        surfaceId,
        catalogId: id,
        components: [
          {
            id: "root",
            component: {
              SurfaceFrame: {
                title: `${meta.label} catalog`,
                eyebrow: id,
                child: "body",
              },
            },
          },
          {
            id: "body",
            component: {
              Column: {
                children: ["headline", "meta", "chip", "confirm"],
              },
            },
          },
          {
            id: "headline",
            component: {
              Text: {
                text: meta.description ?? "Catalog-driven surface",
              },
            },
          },
          {
            id: "meta",
            component: {
              ContextStrip: {
                items: [
                  { label: "Catalog", value: id },
                  { label: "Types", value: String(meta.componentTypes.length) },
                ],
              },
            },
          },
          {
            id: "chip",
            component: {
              ChipGroup: {
                label: "Sample",
                options: ["One", "Two"],
                binding: "/chip",
              },
            },
          },
          {
            id: "confirm",
            component: {
              ConfirmBar: {
                primaryLabel: "Primary",
                secondaryLabel: "Secondary",
              },
            },
          },
        ],
        dataModel: { chip: "One" },
      },
    };
    applyA2uiMessage(store, message);
    tick += 1;
    emit("catalog_switch", { catalogId: id, componentTypes: meta.componentTypes });
  }

  $effect(() => {
    seedSurface(catalogId);
  });
</script>

<SurfaceFrame eyebrow="Catalogs" title="Single host, many catalogs">
  <ContextStrip
    items={[
      { label: "Active", value: catalogId },
      { label: "Label", value: catalog.label },
      { label: "Host", value: surfaceId },
    ]}
  />

  <ChipGroup
    name="catalog"
    options={[...catalogOptions]}
    value={catalogId}
    onSelect={(value) => {
      catalogId = value as CatalogId;
    }}
  />

  <StatusPill label={`${catalog.componentTypes.length} component types`} tone="accent" />

  <div class="host">
    {#if surface}
      <A2UISurface {surface} onAction={(patch) => emit("a2ui_surface_action", patch as unknown as Record<string, unknown>)} />
    {:else}
      <p class="wait">Hydrating surface…</p>
    {/if}
  </div>

  <JsonInspector
    label="Catalog metadata"
    value={{ id: catalog.id, label: catalog.label, types: catalog.componentTypes }}
  />
</SurfaceFrame>

<style>
  .host {
    min-height: 8rem;
    border: 1px dashed var(--kit-border);
    border-radius: calc(var(--kit-radius) - 0.1rem);
    padding: 0.55rem;
  }

  .wait {
    margin: 0;
    color: var(--kit-muted);
    font-size: 0.88rem;
  }
</style>