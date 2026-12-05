# ADR 0004: The catalog checks every reference and stops on a broken one

- Status: Accepted (2026-12-05)
- Date: 2026-12-05

## Context

The perk data was written from the official planner and is corrected by hand (`docs/data.md`). A typo
in a requirement, a perk listed before its parent or a perk on a row its tree does not have would show
a tree that cannot be built, or decode a build code wrongly.

## Decision

`createCatalog` joins the data into lookups once, when the page starts
(`src/catalog/catalog.ts:52@bea7dae`, `src/main.tsx:16@bea7dae`), and throws on the first broken
reference: an unknown or duplicate id, a perk that requires itself through a chain, a requirement from
another tree, a parent listed after its child, and a perk on a row its tree does not have
(`src/catalog/catalog.ts:39,60,68,79@bea7dae`).

## Considered

- **Checking only in tests.** A test covers the data it was written for. The catalog checks whatever
  data the page is built with.
- **Skipping a broken perk.** The page would open with a tree that silently lacks a perk.

## Consequences

- A broken data change stops the page from opening, and the tests fail first, because every test builds
  the game catalog.
- The build code can rely on parents coming before their children.

Not verified: how long the checks take on a slow phone once weapons and cyberware are in the catalog.

## Sources

- `src/catalog/catalog.ts:39,52,60,68,79@bea7dae`
- `src/main.tsx:16@bea7dae`
