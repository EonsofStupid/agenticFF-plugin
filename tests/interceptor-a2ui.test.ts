import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { hydrateInterceptorSurface } from "../ui/src/lib/a2ui/interceptor/hydrate.ts";
import { validateInterceptorPayload } from "../ui/src/lib/a2ui/interceptor/validate.ts";
import { SurfaceStore } from "../ui/src/lib/a2ui/surface-store.ts";

const fixturesDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../ui/fixtures/a2ui",
);

describe("clyffy.interceptor.a2ui.v1", () => {
  it("validates the verbatim example fixture and hydrates an A2UI surface", () => {
    const raw = JSON.parse(
      readFileSync(path.join(fixturesDir, "example-payload.json"), "utf8"),
    );
    const result = validateInterceptorPayload(raw);
    expect(result.ok).toBe(true);
    expect(result.payload?.schema_version).toBe("clyffy.interceptor.a2ui.v1");
    expect(result.payload?.surface).toBe("intercept");

    const messages = hydrateInterceptorSurface(result.payload!);
    expect(messages).toHaveLength(1);
    expect("createSurface" in messages[0]!).toBe(true);

    const store = new SurfaceStore();
    store.applyAll(messages);
    const surface = store.get("interceptor-main")!;
    expect(surface.catalogId).toBe("clyffy.interceptor");
    expect(surface.components.has("root")).toBe(true);
    expect(surface.components.has("confirm")).toBe(true);
  });

  it("rejects payloads that break the schema", () => {
    const bad = validateInterceptorPayload({
      schema_version: "nope",
      surface: "intercept",
    });
    expect(bad.ok).toBe(false);
    expect(bad.errors.length).toBeGreaterThan(0);
  });
});
