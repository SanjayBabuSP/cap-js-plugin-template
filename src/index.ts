import { getConfig } from './config';
import { LOG_NAMESPACE, PLUGIN_NAME } from './meta';
import type { CdsRequest, CdsRuntime, CdsService } from './types';

/**
 * Activates the plugin for one CDS service.
 *
 * This is the single extension point used by `src/cds-plugin.ts` after CAP has
 * matched a service. Register event handlers, wrap service methods, or
 * decorate the service instance here.
 */
export function applyPlugin(cds: CdsRuntime, service: CdsService): void {
  const LOG = cds.log(LOG_NAMESPACE);
  const config = getConfig(cds);

  if (!config.enabled) {
    LOG.info(`[${PLUGIN_NAME}] disabled for service ${service.name}`);
    return;
  }

  LOG.info(`[${PLUGIN_NAME}] activated for service ${service.name}`);

  const headerName = config.demoHeader;

  if (headerName) {
    service.before('READ', '*', (req: CdsRequest) => {
      req.http?.res?.setHeader(headerName, PLUGIN_NAME);
    });
  }
}
