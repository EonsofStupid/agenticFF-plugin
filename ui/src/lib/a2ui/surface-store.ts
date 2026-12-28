import { getAtPath, setAtPath } from "./path.js";
import type {
  A2uiAgentMessage,
  A2uiComponentNode,
  A2uiSurfaceState,
  JsonValue,
  TextOrBinding,
} from "./types.js";

function isBinding(value: unknown): value is { "@path": string } {
  return (
    !!value &&
    typeof value === "object" &&
    "@path" in (value as Record<string, unknown>) &&
    typeof (value as { "@path": unknown })["@path"] === "string"
  );
}

export function resolveText(
  value: TextOrBinding | undefined,
  dataModel: Record<string, JsonValue>,
): string {
  if (value == null) return "";
  if (typeof value === "string") return value;
  if (isBinding(value)) {
    const resolved = getAtPath(dataModel, value["@path"]);
    return resolved == null ? "" : String(resolved);
  }
  return String(value);
}

export class SurfaceStore {
  private surfaces = new Map<string, A2uiSurfaceState>();

  list(): A2uiSurfaceState[] {
    return [...this.surfaces.values()];
  }

  get(surfaceId: string): A2uiSurfaceState | undefined {
    return this.surfaces.get(surfaceId);
  }

  clear(): void {
    this.surfaces.clear();
  }

  apply(message: A2uiAgentMessage): A2uiSurfaceState | null {
    if ("createSurface" in message) {
      const payload = message.createSurface;
      if (this.surfaces.has(payload.surfaceId)) {
        throw new Error(
          `INTEGRITY_ERROR: surface already exists: ${payload.surfaceId}`,
        );
      }
      const components = new Map<string, A2uiComponentNode>();
      for (const node of payload.components ?? []) {
        components.set(node.id, node);
      }
      const state: A2uiSurfaceState = {
        surfaceId: payload.surfaceId,
        catalogId: payload.catalogId ?? "clyffy.basic",
        components,
        dataModel: { ...(payload.dataModel ?? {}) },
      };
      this.surfaces.set(payload.surfaceId, state);
      return state;
    }

    if ("updateComponents" in message) {
      const payload = message.updateComponents;
      const state = this.require(payload.surfaceId);
      for (const node of payload.components) {
        state.components.set(node.id, node);
      }
      return state;
    }

    if ("updateDataModel" in message) {
      const payload = message.updateDataModel;
      const state = this.require(payload.surfaceId);
      state.dataModel = setAtPath(
        state.dataModel,
        payload.path,
        payload.value,
      );
      return state;
    }

    if ("deleteSurface" in message) {
      this.surfaces.delete(message.deleteSurface.surfaceId);
      return null;
    }

    throw new Error("Unsupported A2UI message");
  }

  applyAll(messages: A2uiAgentMessage[]): void {
    for (const message of messages) this.apply(message);
  }

  private require(surfaceId: string): A2uiSurfaceState {
    const state = this.surfaces.get(surfaceId);
    if (!state) {
      throw new Error(`Unknown surfaceId: ${surfaceId}`);
    }
    return state;
  }
}

export function applyA2uiMessage(
  store: SurfaceStore,
  message: A2uiAgentMessage,
): A2uiSurfaceState | null {
  return store.apply(message);
}
