import type { JsonValue } from "./types";

export function normalizePointer(path: string | undefined): string[] {
  if (!path || path === "/" || path === "") return [];
  const raw = path.startsWith("/") ? path.slice(1) : path;
  return raw
    .split("/")
    .filter((segment) => segment.length > 0)
    .map((segment) => segment.replace(/~1/g, "/").replace(/~0/g, "~"));
}

export function getAtPath(
  model: Record<string, JsonValue>,
  path: string | undefined,
): JsonValue {
  const parts = normalizePointer(path);
  let cursor: JsonValue = model;
  for (const part of parts) {
    if (cursor === null || typeof cursor !== "object" || Array.isArray(cursor)) {
      return null;
    }
    cursor = (cursor as Record<string, JsonValue>)[part] ?? null;
  }
  return cursor;
}

export function setAtPath(
  model: Record<string, JsonValue>,
  path: string | undefined,
  value: JsonValue,
): Record<string, JsonValue> {
  const parts = normalizePointer(path);
  if (parts.length === 0) {
    if (value !== null && typeof value === "object" && !Array.isArray(value)) {
      return { ...(value as Record<string, JsonValue>) };
    }
    return {};
  }

  const root: Record<string, JsonValue> = { ...model };
  let cursor: Record<string, JsonValue> = root;

  for (let i = 0; i < parts.length - 1; i += 1) {
    const key = parts[i]!;
    const next = cursor[key];
    const clone =
      next !== null && typeof next === "object" && !Array.isArray(next)
        ? { ...(next as Record<string, JsonValue>) }
        : {};
    cursor[key] = clone;
    cursor = clone;
  }

  const leaf = parts[parts.length - 1]!;
  if (value === null) {
    delete cursor[leaf];
  } else {
    cursor[leaf] = value;
  }
  return root;
}
