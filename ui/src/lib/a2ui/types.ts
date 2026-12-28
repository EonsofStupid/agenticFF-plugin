/** A2UI 1.0 agent→renderer message envelopes (subset used by this renderer). */

export type A2uiVersion = "1.0";

export type JsonValue =
  | null
  | boolean
  | number
  | string
  | JsonValue[]
  | { [key: string]: JsonValue };

export type Binding = { "@path": string };

export type TextOrBinding = string | Binding;

export interface A2uiComponentNode {
  id: string;
  component: Record<string, unknown>;
  "@catalogId"?: string;
}

export interface CreateSurfaceMessage {
  createSurface: {
    surfaceId: string;
    catalogId?: string;
    sendDataModel?: boolean;
    components?: A2uiComponentNode[];
    dataModel?: Record<string, JsonValue>;
  };
}

export interface UpdateComponentsMessage {
  updateComponents: {
    surfaceId: string;
    components: A2uiComponentNode[];
  };
}

export interface UpdateDataModelMessage {
  updateDataModel: {
    surfaceId: string;
    path?: string;
    value: JsonValue;
  };
}

export interface DeleteSurfaceMessage {
  deleteSurface: {
    surfaceId: string;
  };
}

export type A2uiAgentMessage =
  | CreateSurfaceMessage
  | UpdateComponentsMessage
  | UpdateDataModelMessage
  | DeleteSurfaceMessage;

export interface A2uiSurfaceState {
  surfaceId: string;
  catalogId: string;
  components: Map<string, A2uiComponentNode>;
  dataModel: Record<string, JsonValue>;
}

export type CatalogId =
  | "clyffy.basic"
  | "clyffy.interceptor"
  | "clyffy.infra"
  | "clyffy.frontend"
  | string;

export interface UserActionPatch {
  action: string;
  surfaceId?: string;
  data: Record<string, unknown>;
  dataModelPatch?: Record<string, JsonValue>;
}
