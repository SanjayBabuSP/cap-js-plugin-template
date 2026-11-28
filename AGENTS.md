# Agent instructions

## Read first

- [`docs/01-canonical/AI_WIKI.md`](docs/01-canonical/AI_WIKI.md) — how the
  template works, why it is structured this way, and the change ledger. Source
  of truth.
- [`docs/AGENTS.md`](docs/AGENTS.md) — documentation layout, naming scheme and
  the mandatory research + plan rule.
- [`docs/README.md`](docs/README.md) — documentation index and reading order.
- [`docs/05-reference/API.md`](docs/05-reference/API.md) — exported API,
  configuration contract and packaging notes.

## Mandatory workflow for every AI agent

1. For any non-trivial change (behaviour change, more than one file, new API),
   write a research note in `docs/02-research/` and a plan in `docs/03-plans/`
   **before editing source code**. Use the `_TEMPLATE.md` files in those
   directories and the `YYYY-MM-DD-slug.md` naming scheme.
2. Keep the public surface typed. CAP types come from `@cap-js/cds-types`;
   do not reintroduce `any` in `src/`.
3. Source files use TSDoc for exported API and `TODO(template):` markers for
   scaffolding. Do not add explanatory inline comments; rationale belongs in
   the wiki.
4. After changing code, update `docs/01-canonical/AI_WIKI.md` in the same
   change: describe what changed and why, add a dated entry to the change
   ledger, and record any new or updated regression test.
5. Verify with `npm run lint`, `npm run build`, `npm run test:unit`,
   `npm run test:integration` and `npm run check:package`.

## Template rules

- `src/meta.ts` is the only place that stores the plugin name, CDS config key
  and log namespace. `npm run template:init` rewrites them for a derived
  package.
- Do not publish the template itself. `package.json` stays private until a
  derived package removes that flag.
- Keep `cds-plugin.js` as the root auto-discovery entrypoint and keep the
  `exports` map compatible with CAP's `require.resolve('<pkg>/cds-plugin')`.
