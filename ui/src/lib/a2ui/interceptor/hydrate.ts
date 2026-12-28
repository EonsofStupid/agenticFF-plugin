import type { A2uiAgentMessage } from "../types.js";
import type { InterceptorPayload } from "./validate.js";

/**
 * Thin adapter: map `clyffy.interceptor.a2ui.v1` into A2UI 1.0 surface messages
 * that the shared renderer can stream.
 */
export function hydrateInterceptorSurface(
  payload: InterceptorPayload,
  surfaceId = "interceptor-main",
): A2uiAgentMessage[] {
  const inferred = payload.costar_hydration.inferred ?? {};
  const messages: A2uiAgentMessage[] = [
    {
      createSurface: {
        surfaceId,
        catalogId: "clyffy.interceptor",
        dataModel: {
          surface: payload.surface,
          trace_id: payload.trace_id ?? null,
          transition_message: payload.intercept_state.transition_message,
          loading_sequence: payload.intercept_state.loading_sequence,
          costar: {
            inferred_context: payload.costar_hydration.inferred_context ?? "",
            inferred: inferred as Record<string, string>,
          },
          missing_fields: payload.costar_hydration.missing_fields,
        },
        components: [
          {
            id: "root",
            component: {
              SurfaceFrame: {
                title: "CoSTAR hydration",
                eyebrow: payload.schema_version,
                child: "body",
              },
            },
          },
          {
            id: "body",
            component: {
              Column: {
                children: ["banner", "fields", "inspector", "confirm"],
              },
            },
          },
          {
            id: "banner",
            component: {
              Text: { text: { "@path": "/transition_message" } },
            },
          },
          {
            id: "fields",
            component: {
              Column: {
                children: payload.costar_hydration.missing_fields.map(
                  (_field, index) => `field-${index}`,
                ),
              },
            },
          },
          ...payload.costar_hydration.missing_fields.map((field, index) => ({
            id: `field-${index}`,
            component: {
              FieldCard: {
                label: field.field,
                prompt: field.ui_prompt,
                options: field.suggested_options ?? [],
                binding: `/costar/inferred/${field.field.toLowerCase()}`,
              },
            },
          })),
          {
            id: "inspector",
            component: {
              JsonInspector: {
                label: "costar.inferred",
                path: "/costar/inferred",
              },
            },
          },
          {
            id: "confirm",
            component: {
              ConfirmBar: {
                primaryLabel: payload.actions?.primary ?? "Confirm",
                secondaryLabel: payload.actions?.secondary ?? "Edit fields",
              },
            },
          },
        ],
      },
    },
  ];

  return messages;
}

export function toConfirmSurfacePatch(
  surfaceId: string,
): A2uiAgentMessage {
  return {
    updateDataModel: {
      surfaceId,
      path: "/surface",
      value: "confirm",
    },
  };
}
