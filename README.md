# cap-js-plugin-template

[![CI](https://github.com/SanjayBabuSP/cap-js-plugin-template/actions/workflows/ci.yml/badge.svg)](https://github.com/SanjayBabuSP/cap-js-plugin-template/actions/workflows/ci.yml)
[![license](https://img.shields.io/npm/l/cap-js-plugin-template.svg)](LICENSE)
[![node](https://img.shields.io/badge/node-%3E%3D20-brightgreen.svg)](package.json)

> A production-ready template for building SAP CAP plugins that are published to
> npm and consumed on SAP BTP.

This template packages the full lifecycle of a CAP plugin: typed runtime
extension points, validated configuration, unit and integration tests against a
real CAP server, npm packaging checks, release-please automation with OIDC
publishing, and a documentation workflow for humans and AI agents.

It is intentionally small. Clone it, run the initializer, and implement your
plugin; the surrounding engineering is already done.

---

## Table of contents

- [Features](#features)
- [Quick start](#quick-start)
- [What the initializer changes](#what-the-initializer-changes)
- [Project structure](#project-structure)
- [How CAP plugins work](#how-cap-plugins-work)
- [How this template works](#how-this-template-works)
- [Configuration](#configuration)
- [Customization guide](#customization-guide)
- [Testing](#testing)
- [Packaging and publishing](#packaging-and-publishing)
- [Scripts](#scripts)
- [Documentation workflow](#documentation-workflow)
- [Contributing](#contributing)
- [License](#license)

---

## Features

- **CAP auto-discovery** through the root `cds-plugin.js` entrypoint and an
  `exports` map that also works with `require.resolve('<pkg>/cds-plugin')`.
- **Fully typed** with `@cap-js/cds-types`; no `any` in `src/`.
- **Validated configuration** with a conventional `cds.requires.<key>` location,
  a top-level fallback and frozen defaults.
- **Single extension point** (`applyPlugin`) plus one lifecycle hook, so the
  template is easy to reason about and easy to replace.
- **Real integration tests** that start an in-process CAP server, seed data and
  prove the plugin was auto-loaded.
- **Packaging gate** with build verification, `publint`, Are the Types Wrong,
  tarball size budget and a publishability check.
- **Release automation** with release-please, canary versions and npm Trusted
  Publishing (OIDC, provenance, no `NPM_TOKEN`).
- **Template initializer** that renames the package, config key, log namespace,
  repository URLs and manifests in one step.
- **Documented workflow** for research, plans and decisions, modeled on the
  `xdp-pdf-renderer` engineering setup.

---

## Quick start

### 1. Create your repository

Use this repository as a GitHub template, or clone it:

```bash
git clone https://github.com/SanjayBabuSP/cap-js-plugin-template.git my-cap-plugin
cd my-cap-plugin
```

### 2. Initialize the package

```bash
npm run template:init -- --name @acme/cap-audit --repo acme/cap-audit \
  --description "Audit-log helpers for SAP CAP" --author "Jane Doe"
```

Run `npm run template:init` without arguments for interactive prompts.
`--dry-run` previews the changes without writing them.

### 3. Install, build, test

```bash
npm install
npm run build
npm test
```

### 4. Implement your plugin

- configuration: `src/config.ts`
- behaviour: `src/index.ts`
- lifecycle hook: `src/cds-plugin.ts`
- identity: `src/meta.ts` (the initializer already handles it)

### 5. Publish when ready

Remove `"private": true` (or re-run the initializer with `--publish`), configure
an npm Trusted Publisher, and push to `main`. See
[Packaging and publishing](#packaging-and-publishing).

---

## What the initializer changes

`npm run template:init -- --name <package>` rewrites:

| File                            | Change                                                                 |
| ------------------------------- | ---------------------------------------------------------------------- |
| `package.json`                  | name, version `0.1.0`, description, author, repository, bugs, homepage |
| `src/meta.ts`                   | `PLUGIN_NAME`, `CONFIG_KEY`, `LOG_NAMESPACE`                           |
| `test/app/package.json`         | the `cds.requires.<config-key>` section                                |
| `test/`, `docs/`, `scripts/`    | package-name and owner references                                      |
| `README.md`                     | replaced with a plugin-focused starter README                          |
| `.release-please-manifest.json` | resets to `0.1.0`                                                      |
| `package-lock.json`             | root name and version (if the lockfile exists)                         |

The script excludes itself, refuses to run twice without `--force`, validates the
npm package name and derives `CONFIG_KEY` from the unscoped package name
(`@acme/cap-audit` → `capAudit`). Use `--config-key` and `--log-namespace` to
override.

---

## Project structure

```text
.
├── cds-plugin.js              CAP auto-discovery entrypoint (JS, required)
├── src/
│   ├── cds-plugin.ts          lifecycle hook and service filter
│   ├── index.ts               applyPlugin() — your extension point
│   ├── config.ts              typed config, defaults and validation
│   ├── meta.ts                package name, config key, log namespace
│   ├── types.ts               aliases for @cap-js/cds-types
│   ├── utils.ts               small pure helpers
│   └── main.ts                public API barrel
├── test/
│   ├── unit/                  config, hooks and helper tests
│   ├── integration/           real CAP server tests
│   ├── helpers/               mock CDS runtime
│   ├── app/                   minimal CAP app with seed data
│   └── setup.ts               CDS_PLUGINS injection
├── scripts/
│   ├── init-template.mjs      rename/bootstrap a derived package
│   ├── verify-package.mjs     build and export verification
│   ├── check-publishable.mjs  blocks template/private/placeholder publishes
│   └── check-pack-size.mjs    tarball size budget
├── docs/                      canonical wiki, research, plans, decisions, reference
├── .github/workflows/         CI, release and PR labelling
├── release-please-config.json
└── package.json
```

---

## How CAP plugins work

CAP scans the dependencies and devDependencies of the host project and loads
`<package>/cds-plugin` for every package that exposes it. Keep the root
`cds-plugin.js` file and the `./cds-plugin` export; both are part of the
contract.

| Hook                           | When it fires            | Typical use                               |
| ------------------------------ | ------------------------ | ----------------------------------------- |
| `cds.on('loaded', model)`      | CDS model is loaded      | Extend or inspect the model               |
| `cds.on('connect', service)`   | A service connects       | Wrap `RemoteService` methods              |
| `cds.on('serving', service)`   | An app service is served | Register handlers on `ApplicationService` |
| `cds.once('served', () => {})` | All services served      | Post-startup work                         |

| Service class            | Description                 |
| ------------------------ | --------------------------- |
| `cds.ApplicationService` | Services defined in `srv/`  |
| `cds.RemoteService`      | External/remote connections |
| `cds.MessagingService`   | Messaging services          |
| `cds.DatabaseService`    | Database services           |

The template uses `serving` with `ApplicationService`. Change
`src/cds-plugin.ts` to target another hook or service type.

---

## How this template works

```mermaid
flowchart LR
    A["CAP starts"] --> B["cds-plugin.js"]
    B --> C["dist/cds-plugin.js"]
    C --> D{"cds.on('serving')"}
    D -->|ApplicationService| E["applyPlugin(cds, service)"]
    E --> F["getConfig(cds)"]
    F --> G{"enabled?"}
    G -->|no| H["log and return"]
    G -->|yes| I["register handlers / wrap methods"]
```

`applyPlugin` is the only function that touches a service. Keep it that way:
when CAP changes or a second lifecycle hook is needed, the change stays in
`src/cds-plugin.ts`.

The optional `demoHeader` setting registers a `before('READ', '*')` handler and
sets an HTTP response header. It is off by default; the test app enables it so
the integration suite can prove discovery, configuration and request handling
end-to-end. Replace it with real behaviour.

---

## Configuration

Users configure the plugin through `cds.env` (`package.json` or `.cdsrc.json`).
Precedence, highest first:

1. `cds.requires.<config-key>` — conventional plugin location
2. `cds.<config-key>` — top-level convenience location
3. `DEFAULTS` in `src/config.ts`

```json
{
  "cds": {
    "requires": {
      "pluginTemplate": {
        "enabled": true,
        "demoHeader": false
      }
    }
  }
}
```

| Field        | Type              | Default | Behaviour                                            |
| ------------ | ----------------- | ------- | ---------------------------------------------------- |
| `enabled`    | `boolean`         | `true`  | Master switch                                        |
| `demoHeader` | `string \| false` | `false` | Demo response header; replace with your own settings |

Configuration sections are validated field by field. Non-object sections and
wrong value types are ignored, and `DEFAULTS` is frozen.

---

## Customization guide

### 1. Define configuration (`src/config.ts`)

Add fields to `PluginConfig`, set safe defaults, and validate them in
`readConfigSection`. Unknown or malformed user input is ignored by design.

### 2. Implement behaviour (`src/index.ts`)

```typescript
service.before('READ', '*', (req) => {
  LOG.debug('READ', req.target?.name);
});
```

You can also wrap methods, decorate the service or register `on`/`after`
handlers. Keep long-running work async and avoid logging payloads.

### 3. Choose the hook (`src/cds-plugin.ts`)

```typescript
cds.on('connect', (service) => {
  if (service instanceof cds.RemoteService) {
    applyPlugin(cds, service);
  }
});
```

### 4. Add helpers (`src/utils.ts`)

Keep pure helpers there; add unit tests in `test/unit/`.

### 5. Update the test app (`test/app/`)

Add services, entities and seed CSV files under `test/app/db/data/`. The
integration suite starts the app in-process.

---

## Testing

```bash
npm run test:unit          # fast, no build required
npm run test:integration   # builds, then starts an in-process CAP server
npm run test:coverage      # unit coverage with thresholds
npm test                   # build + all suites
```

- Unit tests use a mock CDS runtime (`test/helpers/mock-cds.ts`).
- Integration tests inject the real entrypoint through `CDS_PLUGINS`
  (`test/setup.ts`), so they exercise `cds-plugin.js` → `dist/cds-plugin.js`
  without installing the package into the test app.
- Coverage thresholds are enforced in `jest.config.js` (90% statements, lines
  and functions; 85% branches).

---

## Packaging and publishing

The template ships with `"private": true`. It can never be published
accidentally: `prepublishOnly` runs `scripts/check-publishable.mjs`, and the
release workflow skips every publish job while the package is private.

When your derived package is ready:

1. Remove `"private": true` from `package.json`.
2. Set the real `name`, `description`, `author`, `repository`, `bugs` and
   `homepage` (the initializer does this).
3. Configure **Trusted Publishing** on npmjs.com:
   - package → Settings → Trusted Publisher → GitHub Actions;
   - owner, repository and workflow file `release.yml`.
4. Push to `main`.

What happens next:

- **release-please** opens a release PR from Conventional Commits and maintains
  `CHANGELOG.md`.
- Merging the release PR publishes the release with `--provenance` through OIDC.
  No `NPM_TOKEN` secret is needed.
- Pushes to `main` that are not releases publish a `canary` version.
- `npm run check:package` locally runs the same packaging gates as CI.

Manual publish (not recommended once automation is enabled):

```bash
npm run build
npm run check:package
npm publish --access public
```

---

## Scripts

| Script                            | Description                            |
| --------------------------------- | -------------------------------------- |
| `npm run build`                   | Clean `dist/` and compile TypeScript   |
| `npm run build:watch`             | Watch mode compilation                 |
| `npm test`                        | Build and run all tests                |
| `npm run test:unit`               | Unit tests only                        |
| `npm run test:integration`        | Build and run integration tests        |
| `npm run test:coverage`           | Unit coverage with thresholds          |
| `npm run lint` / `lint:fix`       | ESLint with zero warnings              |
| `npm run format` / `format:check` | Prettier                               |
| `npm run verify`                  | Verify build output and public exports |
| `npm run check:size`              | Tarball size budget                    |
| `npm run check:publint`           | Package lint                           |
| `npm run check:types`             | Are the Types Wrong                    |
| `npm run check:package`           | Build + all packaging checks           |
| `npm run template:init`           | Initialize a derived package           |
| `npm run template:check`          | Publishability check                   |

---

## Documentation workflow

[`docs/01-canonical/AI_WIKI.md`](docs/01-canonical/AI_WIKI.md) is the single
source of truth for architecture and rationale. [`AGENTS.md`](AGENTS.md) is the
short pointer agents read first.

Non-trivial changes require a dated research note in `docs/02-research/` and a
plan in `docs/03-plans/` **before** source edits. Decisions that need
justification go in `docs/04-decisions/`. After implementation, update the wiki
in the same change. Source files contain only TSDoc and `TODO(template):`
markers; rationale lives in the wiki.

---

## Contributing

Contributions are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) first.

Use [Conventional Commits](https://www.conventionalcommits.org/):

- `feat:` — new feature (minor release)
- `fix:` — bug fix (patch release)
- `feat!:` or `BREAKING CHANGE:` — major release

---

## License

[MIT](LICENSE)
