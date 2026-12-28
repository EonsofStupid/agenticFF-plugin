import type { Component } from "svelte";
import type { A2uiComponentNode, A2uiSurfaceState, CatalogId } from "../types";

export interface CatalogRenderContext {
  surface: A2uiSurfaceState;
  resolveChild: (id: string) => A2uiComponentNode | undefined;
  emitAction: (action: string, data?: Record<string, unknown>) => void;
}

export interface CatalogEntry {
  id: CatalogId;
  label: string;
  description: string;
  /** Supported component type keys inside `component: { TypeName: props }`. */
  componentTypes: string[];
}

export type CatalogComponentMap = Record<
  string,
  Component<Record<string, unknown>>
>;
