import type { Component } from "svelte";
import BotAssignmentExample from "./01-bot-assignment/BotAssignmentExample.svelte";
import CoStarHydrationExample from "./02-costar-hydration/CoStarHydrationExample.svelte";
import A2uiStreamerExample from "./03-a2ui-streamer/A2uiStreamerExample.svelte";
import TaxonomyExplorerExample from "./04-taxonomy-explorer/TaxonomyExplorerExample.svelte";
import BlastRadiusExample from "./05-blast-radius/BlastRadiusExample.svelte";
import IntakeWizardExample from "./06-intake-wizard/IntakeWizardExample.svelte";
import BridgeConsoleExample from "./07-bridge-console/BridgeConsoleExample.svelte";
import DiffReviewExample from "./08-diff-review/DiffReviewExample.svelte";
import KitPlaygroundExample from "./09-kit-playground/KitPlaygroundExample.svelte";
import CatalogSwitcherExample from "./10-catalog-switcher/CatalogSwitcherExample.svelte";

export type ExampleCategory =
  | "assignment"
  | "interceptor"
  | "a2ui"
  | "taxonomy"
  | "safety"
  | "intake"
  | "bridge"
  | "review"
  | "kit"
  | "catalogs";

export interface ExampleActionDetail {
  action: string;
  data: Record<string, unknown>;
}

export interface ExampleDefinition {
  id: string;
  title: string;
  category: ExampleCategory;
  summary: string;
  component: Component<{ onAction?: (detail: ExampleActionDetail) => void }>;
}

export const examples: ExampleDefinition[] = [
  {
    id: "01-bot-assignment",
    title: "Bot assignment",
    category: "assignment",
    summary: "Assigned vs Generalist toggle with shippin .ai health pills.",
    component: BotAssignmentExample,
  },
  {
    id: "02-costar-hydration",
    title: "CoSTAR hydration",
    category: "interceptor",
    summary: "Interceptor payload validation, loading sequence, and confirm surface.",
    component: CoStarHydrationExample,
  },
  {
    id: "03-a2ui-streamer",
    title: "A2UI streamer",
    category: "a2ui",
    summary: "Step through createSurface / updateComponents / updateDataModel.",
    component: A2uiStreamerExample,
  },
  {
    id: "04-taxonomy-explorer",
    title: "Taxonomy explorer",
    category: "taxonomy",
    summary: "Navigate AGENTS.md and .ai folders with copyable relative links.",
    component: TaxonomyExplorerExample,
  },
  {
    id: "05-blast-radius",
    title: "Blast radius",
    category: "safety",
    summary: "Env/host chips, reversible checklist, two-step confirm.",
    component: BlastRadiusExample,
  },
  {
    id: "06-intake-wizard",
    title: "Intake wizard",
    category: "intake",
    summary: "Three-step chip picker emitting a structured brief JSON.",
    component: IntakeWizardExample,
  },
  {
    id: "07-bridge-console",
    title: "Bridge console",
    category: "bridge",
    summary: "Simulate MCP App JSON-RPC host ↔ app messages.",
    component: BridgeConsoleExample,
  },
  {
    id: "08-diff-review",
    title: "Diff review",
    category: "review",
    summary: "Per-hunk Approve / Request edit / Comment verdict payload.",
    component: DiffReviewExample,
  },
  {
    id: "09-kit-playground",
    title: "Kit playground",
    category: "kit",
    summary: "Live toggles for kit primitives and copyable A2UI JSON.",
    component: KitPlaygroundExample,
  },
  {
    id: "10-catalog-switcher",
    title: "Catalog switcher",
    category: "catalogs",
    summary: "Swap clyffy catalogs on one A2UISurface host.",
    component: CatalogSwitcherExample,
  },
];

export const exampleCategories: ExampleCategory[] = [
  "assignment",
  "interceptor",
  "a2ui",
  "taxonomy",
  "safety",
  "intake",
  "bridge",
  "review",
  "kit",
  "catalogs",
];