# ADR-0002 — Two-layer UI kit + A2UI Examples Lab

## Decision

Ship a hypermodular UI stack:

1. **`ui/src/lib/kit/`** — owned Svelte 5 primitives (SurfaceFrame, FieldCard, ChipGroup, …)
2. **`ui/src/lib/a2ui/`** — A2UI 1.0 surface envelopes (`createSurface`, `updateComponents`, `updateDataModel`, `deleteSurface`) mapped onto the kit, plus a thin `clyffy.interceptor.a2ui.v1` validator/hydrator using Jesse’s verbatim schema + fixture
3. **`ui/src/lib/examples/`** — 10 interactive Examples Lab demos, also served as `ui://agenticff/examples-lab.html`

## Why

Interactive pattern hunting needs a local lab (`npm run dev`) and the same surfaces inside MCP Apps. Separating kit from A2UI keeps declarative streaming independent of primitive styling, and catalogs (`clyffy.basic|interceptor|infra|frontend`) prove one host can swap specialist component sets.

## Consequences

- New MCP App bundles must stay single-file under 8 MiB
- Interceptor fixtures live under `ui/fixtures/a2ui/` and must remain schema-valid
- Future features add `examples/<nn>-<name>/` + registry entry; do not grow the bot-assignment feature folder into a junk drawer
