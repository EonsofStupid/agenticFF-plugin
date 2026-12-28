import type { CatalogId } from "../types";
import type { CatalogEntry as Entry } from "./types";

export const basicCatalog: Entry = {
  id: "clyffy.basic",
  label: "Basic",
  description: "Text, Column, Row, Button, StatusPill, JsonInspector",
  componentTypes: [
    "Text",
    "Column",
    "Row",
    "Button",
    "StatusPill",
    "JsonInspector",
    "SurfaceFrame",
  ],
};

export const interceptorCatalog: Entry = {
  id: "clyffy.interceptor",
  label: "Interceptor",
  description: "CoSTAR hydration: FieldCard, ChipGroup, ConfirmBar, TermTooltip",
  componentTypes: [
    ...basicCatalog.componentTypes,
    "FieldCard",
    "ChipGroup",
    "ConfirmBar",
    "TermTooltip",
    "ContextStrip",
    "ActionRow",
  ],
};

export const infraCatalog: Entry = {
  id: "clyffy.infra",
  label: "Infra",
  description: "Blast-radius / guardrail confirm patterns",
  componentTypes: [
    ...basicCatalog.componentTypes,
    "ContextStrip",
    "ChipGroup",
    "ConfirmBar",
    "FieldCard",
    "ActionRow",
  ],
};

export const frontendCatalog: Entry = {
  id: "clyffy.frontend",
  label: "Frontend",
  description: "Design-token and kit playground oriented catalog",
  componentTypes: [
    ...interceptorCatalog.componentTypes,
  ],
};

const ALL: Record<string, Entry> = {
  "clyffy.basic": basicCatalog,
  "clyffy.interceptor": interceptorCatalog,
  "clyffy.infra": infraCatalog,
  "clyffy.frontend": frontendCatalog,
};

export function getCatalog(id: CatalogId | string): Entry {
  return ALL[id] ?? basicCatalog;
}

export function listCatalogs(): Entry[] {
  return Object.values(ALL);
}

export type { Entry as CatalogEntry };
