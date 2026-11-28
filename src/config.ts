import { CONFIG_KEY } from './meta';
import type { CdsRuntime } from './types';
import { isRecord } from './utils';

/**
 * Configuration contract for the plugin.
 *
 * Add the settings your plugin needs here, give each one a safe default in
 * {@link DEFAULTS}, and read them through {@link getConfig}.
 */
export interface PluginConfig {
  /** Master switch. When false the plugin logs and registers nothing. */
  enabled: boolean;
  /**
   * Optional response header used by the starter demonstration. Set it to a
   * header name (for example `x-my-plugin`) to prove the plugin is active, or
   * leave it `false` to disable the demo. Replace this with your own feature.
   */
  demoHeader: string | false;
}

export const DEFAULTS: Readonly<PluginConfig> = Object.freeze({
  enabled: true,
  demoHeader: false,
});

/**
 * Reads plugin configuration from CAP and merges it with {@link DEFAULTS}.
 *
 * Precedence, highest first:
 * 1. `cds.requires.<config-key>` (CAP's conventional plugin location)
 * 2. `cds.<config-key>` (top-level convenience location)
 * 3. {@link DEFAULTS}
 *
 * Configure it in `package.json` or `.cdsrc.json`:
 *
 * ```json
 * { "cds": { "requires": { "pluginTemplate": { "enabled": true } } } }
 * ```
 */
export function getConfig(cds: CdsRuntime): PluginConfig {
  const requires = isRecord(cds.env?.requires) ? cds.env.requires : {};
  const root = cds.env as unknown as Record<string, unknown>;
  const fromRequires = (requires as Record<string, unknown>)[CONFIG_KEY];
  const fromRoot = root[CONFIG_KEY];

  return {
    ...DEFAULTS,
    ...readConfigSection(fromRoot),
    ...readConfigSection(fromRequires),
  };
}

function readConfigSection(value: unknown): Partial<PluginConfig> {
  if (!isRecord(value)) {
    return {};
  }

  const section: Partial<PluginConfig> = {};

  if (typeof value.enabled === 'boolean') {
    section.enabled = value.enabled;
  }

  if (value.demoHeader === false) {
    section.demoHeader = false;
  } else if (typeof value.demoHeader === 'string' && value.demoHeader.trim()) {
    section.demoHeader = value.demoHeader.trim();
  }

  return section;
}
