# ADR 0005: The layers are enforced by ESLint import rules

- Status: Accepted (2026-12-05)
- Date: 2026-12-05

## Context

The code is split into data, catalog, build, planner and app, each importing only from the layers
before it, and the model knows nothing about React (`AGENTS.md`, section How the code is split). A
split that lives only in a document erodes with the first convenient import.

## Decision

`import-x/no-restricted-paths` forbids every import against the order
(`eslint.config.js:45-48@bea7dae`), and `no-restricted-imports` keeps React out of data, catalog and
build (`eslint.config.js:71@bea7dae`). `pnpm check` runs ESLint with no warnings allowed, in CI too.

## Considered

- **Separate packages per layer.** The same guarantee with far more setup for a single page.
- **Review alone.** Works until the reviewer misses one import.

## Consequences

- A wrong import fails `pnpm check` locally and in CI.
- The rules came over from the sibling planners unchanged, so the three repositories share one shape.

Not verified: nothing beyond what `pnpm check` runs.

## Sources

- `eslint.config.js:45-48,71@bea7dae`
