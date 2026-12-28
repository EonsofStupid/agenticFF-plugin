<script lang="ts">
  import {
    ActionRow,
    ChipGroup,
    ConfirmBar,
    ContextStrip,
    FieldCard,
    JsonInspector,
    StatusPill,
    SurfaceFrame,
    TermTooltip,
  } from "$lib/kit";
  import { getCatalog } from "./catalogs/registry";
  import { getAtPath } from "./path";
  import { resolveText } from "./surface-store";
  import type {
    A2uiComponentNode,
    A2uiSurfaceState,
    JsonValue,
    TextOrBinding,
    UserActionPatch,
  } from "./types";

  interface Props {
    surface: A2uiSurfaceState;
    onAction?: (patch: UserActionPatch) => void;
  }

  let { surface, onAction }: Props = $props();

  const catalog = $derived(getCatalog(surface.catalogId));
  const root = $derived(surface.components.get("root"));

  function emit(action: string, data: Record<string, unknown> = {}): void {
    onAction?.({
      action,
      surfaceId: surface.surfaceId,
      data,
      dataModelPatch: surface.dataModel,
    });
  }

  function child(id: string | undefined): A2uiComponentNode | undefined {
    if (!id) return undefined;
    return surface.components.get(id);
  }

  function typeName(node: A2uiComponentNode): string {
    return Object.keys(node.component)[0] ?? "Unknown";
  }

  function propsOf(node: A2uiComponentNode): Record<string, unknown> {
    const key = typeName(node);
    const value = node.component[key];
    return value && typeof value === "object"
      ? (value as Record<string, unknown>)
      : {};
  }

  function supported(type: string): boolean {
    return catalog.componentTypes.includes(type);
  }
</script>

{#snippet renderNode(node: A2uiComponentNode | undefined)}
  {#if !node}
    <p class="missing">Missing component</p>
  {:else}
    {@const type = typeName(node)}
    {@const props = propsOf(node)}
    {#if !supported(type)}
      <p class="missing">Catalog {catalog.id} does not include {type}</p>
    {:else if type === "SurfaceFrame"}
      <SurfaceFrame
        title={resolveText(props.title as TextOrBinding, surface.dataModel)}
        eyebrow={resolveText(props.eyebrow as TextOrBinding, surface.dataModel)}
      >
        {@render renderNode(child(props.child as string | undefined))}
      </SurfaceFrame>
    {:else if type === "Column"}
      <div class="col">
        {#each (props.children as string[] | undefined) ?? [] as id (id)}
          {@render renderNode(child(id))}
        {/each}
      </div>
    {:else if type === "Row"}
      <div class="row">
        {#each (props.children as string[] | undefined) ?? [] as id (id)}
          {@render renderNode(child(id))}
        {/each}
      </div>
    {:else if type === "Text"}
      <p class="text">
        {resolveText(props.text as TextOrBinding, surface.dataModel)}
      </p>
    {:else if type === "Button"}
      <button
        type="button"
        class="btn"
        onclick={() =>
          emit(String(props.action ?? "button"), {
            id: node.id,
            label: resolveText(props.label as TextOrBinding, surface.dataModel),
          })}
      >
        {resolveText(props.label as TextOrBinding, surface.dataModel) || "Action"}
      </button>
    {:else if type === "StatusPill"}
      <StatusPill
        label={resolveText(props.label as TextOrBinding, surface.dataModel)}
        tone={(props.tone as "ok" | "warn" | "muted" | "accent" | "danger") ?? "muted"}
      />
    {:else if type === "ContextStrip"}
      <ContextStrip
        items={((props.items as Array<{ label: string; value: TextOrBinding }>) ?? []).map(
          (item) => ({
            label: item.label,
            value: resolveText(item.value, surface.dataModel),
          }),
        )}
      />
    {:else if type === "FieldCard"}
      <FieldCard
        label={String(props.label ?? "")}
        prompt={props.prompt ? String(props.prompt) : undefined}
        required={Boolean(props.required)}
      >
        <ChipGroup
          options={(props.options as string[]) ?? []}
          value={String(
            getAtPath(surface.dataModel, props.binding as string | undefined) ?? "",
          )}
          onSelect={(value) =>
            emit("field.select", {
              field: props.label,
              binding: props.binding,
              value,
            })}
        />
      </FieldCard>
    {:else if type === "ChipGroup"}
      <ChipGroup
        options={(props.options as string[]) ?? []}
        value={resolveText(props.value as TextOrBinding, surface.dataModel)}
        onSelect={(value) => emit("chip.select", { id: node.id, value })}
      />
    {:else if type === "ConfirmBar"}
      <ConfirmBar
        primaryLabel={String(props.primaryLabel ?? "Confirm")}
        secondaryLabel={String(props.secondaryLabel ?? "Edit")}
        onPrimary={() => emit("confirm", { id: node.id })}
        onSecondary={() => emit("edit", { id: node.id })}
      />
    {:else if type === "TermTooltip"}
      <TermTooltip
        term={String(props.term ?? "")}
        definition={String(props.definition ?? "")}
      />
    {:else if type === "ActionRow"}
      <ActionRow>
        {#each (props.children as string[] | undefined) ?? [] as id (id)}
          {@render renderNode(child(id))}
        {/each}
      </ActionRow>
    {:else if type === "JsonInspector"}
      <JsonInspector
        label={String(props.label ?? "JSON")}
        value={getAtPath(surface.dataModel, props.path as string | undefined) as JsonValue}
      />
    {:else}
      <p class="missing">Unhandled type: {type}</p>
    {/if}
  {/if}
{/snippet}

<div class="a2ui" data-catalog={surface.catalogId} data-surface={surface.surfaceId}>
  {@render renderNode(root)}
</div>

<style>
  .a2ui {
    display: grid;
    gap: 0.65rem;
  }

  .col,
  .row {
    display: flex;
    gap: 0.55rem;
  }

  .col {
    flex-direction: column;
  }

  .row {
    flex-wrap: wrap;
    align-items: center;
  }

  .text {
    margin: 0;
    line-height: 1.45;
  }

  .btn {
    border: 1px solid var(--kit-border);
    background: var(--kit-accent);
    color: var(--kit-accent-ink);
    border-radius: 0.45rem;
    padding: 0.45rem 0.75rem;
    cursor: pointer;
  }

  .missing {
    margin: 0;
    color: var(--kit-warn);
    font-size: 0.85rem;
  }
</style>
