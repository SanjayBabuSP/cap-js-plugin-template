# AI Wiki — cap-js-plugin-template (source of truth)

This file is the **authoritative explanation of why the template is the way it
is**. Source code intentionally contains only TSDoc, `TODO(template):` markers
and the logic itself. If you change code, update this file in the same change.

## 0. Mandatory protocol for AI agents and maintainers

1. **Read this file before editing any code.** Also read
   [`docs/AGENTS.md`](AGENTS.md), [`docs/05-reference/API.md`](../05-reference/API.md)
   and the root [`README.md`](../../README.md).
2. **Code contains no explanatory inline comments.** Put explanations here.
   TSDoc on exported API and `TODO(template):` scaffolding are the only
   exceptions.
3. **Every code change must update this file:** describe _what_ changed and
   _why_, and add a dated entry to §10.
4. **Verify before finishing:** see §9. All commands must pass.

## 1. Purpose and scope

Provide a production-ready starting point for SAP CAP plugins that are
published to npm and consumed on SAP BTP.

The template is deliberately small: one lifecycle hook, one typed service
extension point, typed configuration, two test levels, packaging checks,
automated releases and a documentation workflow.

Out of scope: business logic, UI, deployment descriptors, and Cloud Foundry or
Kyma manifests. Derived packages add those.

## 2. Repository map

| Path                 | Responsibility                                             |
| -------------------- | ---------------------------------------------------------- |
| `cds-plugin.js`      | CAP auto-discovery entrypoint; loads `dist/cds-plugin.js`  |
| `src/cds-plugin.ts`  | Chooses the CAP lifecycle hook and service filter          |
| `src/index.ts`       | `applyPlugin()` — the single service extension point       |
| `src/config.ts`      | `PluginConfig`, `DEFAULTS`, validated `getConfig()`        |
| `src/meta.ts`        | Package name, config key and log namespace                 |
| `src/types.ts`       | Aliases for `@cap-js/cds-types` types                      |
| `src/utils.ts`       | Small pure helpers                                         |
| `src/main.ts`        | Public API barrel for programmatic consumers               |
| `test/unit/`         | Pure unit tests and mock CDS runtime                       |
| `test/integration/`  | Real in-process CAP server tests                           |
| `test/app/`          | Minimal CAP application with seed data                     |
| `test/setup.ts`      | Injects the plugin entrypoint through `CDS_PLUGINS`        |
| `scripts/`           | Packaging, template initialization and verification        |
| `docs/`              | Canonical knowledge, research, plans, decisions, reference |
| `.github/workflows/` | CI, release and PR labelling                               |

### Where do I change X

| Change                              | Start here                                       |
| ----------------------------------- | ------------------------------------------------ |
| Plugin behaviour                    | `src/index.ts`                                   |
| Configuration fields and validation | `src/config.ts`                                  |
| Lifecycle hook or service filter    | `src/cds-plugin.ts`                              |
| Package/config/log identity         | `src/meta.ts` (or `npm run template:init`)       |
| Public exports                      | `src/main.ts`                                    |
| Test app data and services          | `test/app/`                                      |
| Packaging and release rules         | `package.json`, `scripts/`, `.github/workflows/` |

## 3. CAP plugin contract

CAP discovers plugins from the **dependencies and devDependencies** of the
project and loads `<package>/cds-plugin`. The loader uses
`require.resolve(dep + '/cds-plugin', { paths: [root] })`, so the `exports` map
must expose the `./cds-plugin` subpath. The template exports both
`./cds-plugin` and `./cds-plugin.js`.

`cds-plugin.js` stays at the package root and requires the compiled
`dist/cds-plugin.js`. It throws a build instruction when `dist/` is missing
instead of silently doing nothing.

### Lifecycle hooks

| Hook                           | When it fires            | Typical use                               |
| ------------------------------ | ------------------------ | ----------------------------------------- |
| `cds.on('loaded', model)`      | CDS model loaded         | Extend or inspect the model               |
| `cds.on('connect', service)`   | A service connects       | Wrap `RemoteService` methods              |
| `cds.on('serving', service)`   | An app service is served | Register handlers on `ApplicationService` |
| `cds.once('served', () => {})` | All services served      | Post-startup work                         |

The template uses `serving` plus `instanceof cds.ApplicationService`. Derived
plugins can switch to `connect`/`RemoteService` or use multiple hooks.

## 4. Runtime design

`applyPlugin(cds, service)` is the only function that touches a service. It:

1. creates a namespaced logger with `cds.log(LOG_NAMESPACE)`;
2. reads configuration with `getConfig(cds)`;
3. returns early when `enabled` is false;
4. registers the optional demo hook.

The demo hook (`demoHeader`) registers `before('READ', '*')` and sets an HTTP
response header. It is disabled by default and exists to prove the plugin is
loaded end-to-end. Derived packages should replace it with real behaviour.

### Configuration precedence

Highest first:

1. `cds.requires.<CONFIG_KEY>` — CAP's conventional plugin location;
2. `cds.<CONFIG_KEY>` — top-level convenience location;
3. `DEFAULTS`.

Sections are validated field by field. Non-object sections and wrong value
types are ignored rather than trusted, so a typo cannot enable unexpected
behaviour. `DEFAULTS` is frozen.

### Logging

Use `cds.log(LOG_NAMESPACE)` and never `console`. The namespace is defined once
in `src/meta.ts` so log filtering stays stable after renaming.

## 5. Build and packaging contract

- TypeScript compiles `src/` to `dist/` with declarations, declaration maps and
  source maps.
- `dist` maps are excluded from the npm package.
- `main` and the `.` export point at `dist/main.js` (the public API); CAP
  auto-discovery resolves the `./cds-plugin` export, which loads the root
  `cds-plugin.js`. `exports` also exposes `./plugin`, `./cds-plugin.js` and
  `./package.json`.
- `@sap/cds` is a peer dependency; it must never become a runtime dependency.
- `files` ships only `cds-plugin.js`, `dist/` and `CHANGELOG.md`; README and
  LICENSE are added automatically by npm.
- `prepublishOnly` runs the publishability check, build and package
  verification.
- `scripts/check-publishable.mjs` blocks accidental publishing of the template
  or of a derived package that still has `private`, the template name or
  `YOUR_ORG`.
- `scripts/check-pack-size.mjs` keeps the tarball under 300 KB.

## 6. Testing strategy

| Level       | Location                | Purpose                                                       |
| ----------- | ----------------------- | ------------------------------------------------------------- |
| Unit        | `test/unit/`            | Config precedence/validation, hook registration, helpers      |
| Integration | `test/integration/`     | Real CAP server, OData endpoints, auto-loaded plugin          |
| Coverage    | `npm run test:coverage` | Unit thresholds: 90% statements/lines/functions, 85% branches |

`test/setup.ts` sets `CDS_PLUGINS` to the root `cds-plugin.js` before CAP is
imported. This exercises the real entrypoint without requiring the package to
be installed into `test/app/node_modules`, and works on Windows and Linux.

Seed data lives in `test/app/db/data/`. The test app enables the demo header so
the integration suite can prove that discovery, configuration and request
handling all work.

## 7. CI and release automation

- **CI** runs formatting, linting, unit coverage, packaging checks, `npm audit`
  and the full test matrix (Node 20/22/24 on Ubuntu and Windows).
- **Release** is gated by a preflight job. While `package.json` is private, all
  release jobs are skipped so the template never publishes itself.
- After a derived package removes `private`, [release-please](https://github.com/googleapis/release-please)
  maintains the changelog and release PR from Conventional Commits.
- Publishing uses npm **Trusted Publishing (OIDC)** with `--provenance`; no
  `NPM_TOKEN` is required. Configure the trusted publisher on npmjs.com.
- Every non-release push to `main` publishes a `canary` version.
- Dependabot groups minor and patch updates and ignores major bumps; review
  majors deliberately.

## 8. Template lifecycle

`npm run template:init -- --name @acme/cap-audit` rewrites:

- `package.json` identity, repository, bugs, homepage and version (`0.1.0`);
- `.release-please-manifest.json` and the root `package-lock.json` metadata;
- `src/meta.ts` (`PLUGIN_NAME`, `CONFIG_KEY`, `LOG_NAMESPACE`);
- `test/app/package.json` and tests that reference the config key;
- package-name and owner references across docs and scripts; `README.md` is
  regenerated from `scripts/templates/README.plugin.md`.

The initializer excludes itself, so it always knows the original template name
and refuses to run twice without `--force`. Use `--dry-run` to preview changes
and `--publish` to remove `private` in the same step.

## 9. Verification

```bash
npm run format:check
npm run lint
npm run build
npm run test:unit
npm run test:integration
npm run test:coverage
npm run check:package
npm test
```

`npm run check:package` runs build, package verification, pack-size, publint
and Are the Types Wrong.

## 10. Change ledger

### 2026-11-28 — CI lockfile and peer resolution

- Pinned `@eslint/js` ^9 as a direct devDependency (the flat config imports it
  anyway) and regenerated `package-lock.json` with npm 10. The previous npm 12
  lock carried a nested `@eslint/js` 10 peer chain from `@sap/cds-dk`, which
  npm 10 rejected with `Missing: eslint@10.16.0 from lock file`.
- Verified `npm ci` with npm 10.8.2, 10.9.4, 11.6.0 and 12.2, plus a clean
  npm 10 install running lint, format, build, unit and integration tests.

### 2026-11-28 — initial production template

- Reworked the starter into a typed, publishable CAP plugin template inspired
  by the engineering setup in `xdp-pdf-renderer`.
- Added `src/meta.ts`, typed CDS aliases, validated configuration precedence,
  an opt-in demo hook and public barrel exports.
- Added unit and integration coverage, including real CAP plugin discovery via
  `CDS_PLUGINS`, seed data and a header assertion.
- Added packaging checks (`verify`, `publint`, `attw`, pack size), release-please
  with OIDC publishing and canary releases, Dependabot, formatting, editor
  config and security policy.
- Added the documentation tree, the `template:init` initializer and a generated
  plugin-focused README.
- Aligned package metadata with the MIT `LICENSE` file.
