import { applyPlugin } from '../../src/index';
import { CONFIG_KEY, PLUGIN_NAME } from '../../src/meta';
import { createMockCds, createMockService } from '../helpers/mock-cds';

describe('applyPlugin', () => {
  it('activates and logs when enabled', () => {
    const { cds, logger } = createMockCds();
    const { service } = createMockService('CatalogService');

    applyPlugin(cds, service);

    expect(logger.info).toHaveBeenCalledWith(
      expect.stringContaining(`[${PLUGIN_NAME}] activated for service CatalogService`)
    );
  });

  it('logs and registers nothing when disabled', () => {
    const { cds, logger } = createMockCds({
      requires: { [CONFIG_KEY]: { enabled: false } },
    });
    const { service, before } = createMockService();

    applyPlugin(cds, service);

    expect(logger.info).toHaveBeenCalledWith(expect.stringContaining('disabled'));
    expect(before).not.toHaveBeenCalled();
  });

  it('registers the demo READ handler when demoHeader is configured', () => {
    const { cds } = createMockCds({
      requires: { [CONFIG_KEY]: { demoHeader: 'x-test-plugin' } },
    });
    const { service, before } = createMockService();

    applyPlugin(cds, service);

    expect(before).toHaveBeenCalledTimes(1);
    expect(before).toHaveBeenCalledWith('READ', '*', expect.any(Function));
  });

  it('sets the configured header for READ requests', () => {
    const { cds } = createMockCds({
      requires: { [CONFIG_KEY]: { demoHeader: 'x-test-plugin' } },
    });
    const { service, before } = createMockService();
    const setHeader = jest.fn();

    applyPlugin(cds, service);

    const handler = before.mock.calls[0]?.[2] as (req: unknown) => void;
    handler({ http: { res: { setHeader } } });

    expect(setHeader).toHaveBeenCalledWith('x-test-plugin', PLUGIN_NAME);
  });

  it('tolerates requests without an HTTP response', () => {
    const { cds } = createMockCds({
      requires: { [CONFIG_KEY]: { demoHeader: 'x-test-plugin' } },
    });
    const { service, before } = createMockService();

    applyPlugin(cds, service);

    const handler = before.mock.calls[0]?.[2] as (req: unknown) => void;

    expect(() => handler({})).not.toThrow();
  });
});
