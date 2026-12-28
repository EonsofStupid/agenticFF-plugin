import Ajv2020 from "ajv/dist/2020.js";
import schema from "../../../../fixtures/a2ui/interceptor-a2ui.schema.json";

export const INTERCEPTOR_SCHEMA_VERSION = "clyffy.interceptor.a2ui.v1" as const;

export type CoStarField =
  | "Context"
  | "Objective"
  | "Style"
  | "Tone"
  | "Audience"
  | "Response";

export interface InterceptorPayload {
  schema_version: typeof INTERCEPTOR_SCHEMA_VERSION;
  surface: "intercept" | "confirm";
  trace_id?: string;
  intercept_state: {
    loading_sequence: string[];
    transition_message: string;
  };
  costar_hydration: {
    inferred_context?: string;
    inferred?: Partial<Record<string, string>>;
    missing_fields: Array<{
      field: CoStarField;
      ui_prompt: string;
      suggested_options?: string[];
    }>;
  };
  gamification_telemetry?: {
    detected_terms?: string[];
    trigger_tooltip?: string | null;
  };
  actions?: {
    primary?: string;
    secondary?: string;
  };
}

export interface ValidationResult {
  ok: boolean;
  errors: string[];
  payload?: InterceptorPayload;
}

const ajv = new Ajv2020({ allErrors: true, strict: false });
const validateFn = ajv.compile(schema);

export function validateInterceptorPayload(data: unknown): ValidationResult {
  const ok = validateFn(data);
  if (!ok) {
    const errors =
      validateFn.errors?.map((error) => {
        const path = error.instancePath || "/";
        return `${path}: ${error.message ?? "invalid"}`;
      }) ?? ["invalid interceptor payload"];
    return { ok: false, errors };
  }
  return { ok: true, errors: [], payload: data as unknown as InterceptorPayload };
}
