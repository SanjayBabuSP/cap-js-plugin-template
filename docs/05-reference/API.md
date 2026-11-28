# Public API — cap-js-plugin-template

- Status: current
- Source: `src/main.ts`, `src/config.ts`, `src/index.ts`, `src/meta.ts`

## Exports

| Export                                                | Type                               | Description                                        |
| ----------------------------------------------------- | ---------------------------------- | -------------------------------------------------- |
| `applyPlugin(cds, service)`                           | `(CdsRuntime, CdsService) => void` | Activates the plugin for one service.              |
| `getConfig(cds)`                                      | `(CdsRuntime) => PluginConfig`     | Reads and validates configuration.                 |
| `DEFAULTS`                                            | `Readonly<PluginConfig>`           | Frozen defaults.                                   |
| `CONFIG_KEY`                                          | `string`                           | Key under `cds.requires` and `cds`.                |
| `PLUGIN_NAME`                                         | `string`                           | Package identity used in logs and the demo header. |
| `LOG_NAMESPACE`                                       | `string`                           | Namespace passed to `cds.log()`.                   |
| `isRecord(value)`                                     | `(unknown) => boolean`             | Plain-object type guard.                           |
| `PluginConfig`                                        | type                               | Configuration contract.                            |
| `CdsRuntime`, `CdsService`, `CdsRequest`, `CdsLogger` | types                              | Aliases for `@cap-js/cds-types`.                   |

Programmatic consumers can import the API from the package root or from
`cap-js-plugin-template/plugin`; both resolve to `dist/main.js`. CAP activation
is separate: CAP resolves the `./cds-plugin` export, which loads the root
`cds-plugin.js` file.

## Configuration

```json
{
  "cds": {
    "requires": {
      "pluginTemplate": {
        "enabled": true,
        "demoHeader": "x-my-plugin"
      }
    }
  }
}
```

| Field        | Type              | Default | Behaviour                                                                                                  |
| ------------ | ----------------- | ------- | ---------------------------------------------------------------------------------------------------------- |
| `enabled`    | `boolean`         | `true`  | When false, the plugin logs and registers nothing.                                                         |
| `demoHeader` | `string \| false` | `false` | When a header name is set, `READ` responses receive it with the package name. Replace with real behaviour. |

Precedence: `cds.requires.<key>` → `cds.<key>` → defaults. Non-object sections
and wrong value types are ignored.

## Lifecycle

The template registers `cds.on('serving')` and filters with
`service instanceof cds.ApplicationService`. `applyPlugin()` receives the CDS
runtime and the service, so derived plugins can add `before`, `on`, `after`
handlers or wrap methods.

## TypeScript

Emitted declarations reference `@sap/cds` through `@cap-js/cds-types`. CAP
TypeScript projects already include that package; if a consumer project does
not, add `@cap-js/cds-types` as a development dependency.

## Packaging contract

- `cds-plugin.js` at the package root is required by CAP auto-discovery.
- `exports` must expose `./cds-plugin` because CAP resolves
  `<package>/cds-plugin`.
- `@sap/cds` is a peer dependency.
- `prepublishOnly` runs `scripts/check-publishable.mjs`, the build and
  `scripts/verify-package.mjs`.

## Failure behaviour

If `dist/cds-plugin.js` is missing, `cds-plugin.js` throws an error that names
the missing build step. This is intentional: a plugin that silently does
nothing is harder to diagnose than a failed startup.

## Security notes

- The plugin does not execute user-supplied code or shell commands.
- Avoid logging request payloads or credentials. Log only identifiers.
- Keep `@sap/cds` as a peer dependency so the host application controls the
  runtime version.
