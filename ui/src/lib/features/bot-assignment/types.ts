export interface TaxonomyHealth {
  docs: boolean;
  instructions: boolean;
  boundaries: boolean;
  notes: boolean;
  projectJson: boolean;
  agentsMd: boolean;
}

export interface BotAssignmentView {
  botId: string;
  botName?: string;
  mode: "assigned" | "generalist";
  projectName: string | null;
  projectPath: string | null;
  aiPath: string | null;
  taxonomy: TaxonomyHealth | null;
  updatedAt: string | null;
}

export interface DiscoveredProject {
  name: string;
  projectPath: string;
  aiPath: string;
  taxonomy: TaxonomyHealth;
  partial: boolean;
}
