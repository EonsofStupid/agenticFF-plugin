export { default as A2UISurface } from "./A2UISurface.svelte";
export {
  applyA2uiMessage,
  resolveText,
  SurfaceStore,
} from "./surface-store";
export { getAtPath, setAtPath, normalizePointer } from "./path";
export {
  basicCatalog,
  frontendCatalog,
  getCatalog,
  infraCatalog,
  interceptorCatalog,
  listCatalogs,
} from "./catalogs/registry";
export {
  hydrateInterceptorSurface,
  toConfirmSurfacePatch,
} from "./interceptor/hydrate";
export {
  INTERCEPTOR_SCHEMA_VERSION,
  validateInterceptorPayload,
  type InterceptorPayload,
  type ValidationResult,
} from "./interceptor/validate";
export type * from "./types";
