export const AI_TAXONOMY_DIRS = [
  "docs",
  "instructions",
  "boundaries",
  "notes",
] as const;

export type AiTaxonomyDir = (typeof AI_TAXONOMY_DIRS)[number];

export interface TaxonomyHealth {
  docs: boolean;
  instructions: boolean;
  boundaries: boolean;
  notes: boolean;
  projectJson: boolean;
  agentsMd: boolean;
}

export interface DiscoveredProject {
  name: string;
  projectPath: string;
  aiPath: string;
  taxonomy: TaxonomyHealth;
  partial: boolean;
}

export interface BotAssignmentRecord {
  botId: string;
  botName?: string;
  projectName: string;
  projectPath: string;
  aiPath: string;
  updatedAt: string;
}

export interface AssignmentRegistryFile {
  version: 1;
  assignments: Record<string, BotAssignmentRecord>;
}

export type AssignmentMode = "assigned" | "generalist";

export interface BotAssignmentView {
  botId: string;
  botName?: string;
  mode: AssignmentMode;
  projectName: string | null;
  projectPath: string | null;
  aiPath: string | null;
  taxonomy: TaxonomyHealth | null;
  updatedAt: string | null;
}
