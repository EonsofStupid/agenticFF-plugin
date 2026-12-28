import { describe, expect, it } from "vitest";
import { SurfaceStore } from "../ui/src/lib/a2ui/surface-store.ts";
import { getAtPath } from "../ui/src/lib/a2ui/path.ts";

describe("A2UI 1.0 surface patching", () => {
  it("creates a surface and incrementally patches components + data model", () => {
    const store = new SurfaceStore();
    store.apply({
      createSurface: {
        surfaceId: "demo",
        catalogId: "clyffy.basic",
        components: [
          {
            id: "root",
            component: { Column: { children: ["title"] } },
          },
          {
            id: "title",
            component: { Text: { text: { "@path": "/headline" } } },
          },
        ],
        dataModel: { headline: "v1" },
      },
    });

    const created = store.get("demo")!;
    expect(created.catalogId).toBe("clyffy.basic");
    expect(created.components.size).toBe(2);
    expect(getAtPath(created.dataModel, "/headline")).toBe("v1");

    store.apply({
      updateComponents: {
        surfaceId: "demo",
        components: [
          {
            id: "status",
            component: { StatusPill: { label: "live", tone: "ok" } },
          },
          {
            id: "root",
            component: { Column: { children: ["title", "status"] } },
          },
        ],
      },
    });

    store.apply({
      updateDataModel: {
        surfaceId: "demo",
        path: "/headline",
        value: "v2",
      },
    });

    const patched = store.get("demo")!;
    expect(patched.components.has("status")).toBe(true);
    expect(getAtPath(patched.dataModel, "/headline")).toBe("v2");

    store.apply({ deleteSurface: { surfaceId: "demo" } });
    expect(store.get("demo")).toBeUndefined();
  });

  it("rejects duplicate createSurface without delete", () => {
    const store = new SurfaceStore();
    store.apply({
      createSurface: { surfaceId: "x", components: [] },
    });
    expect(() =>
      store.apply({ createSurface: { surfaceId: "x", components: [] } }),
    ).toThrow(/INTEGRITY_ERROR/);
  });
});
