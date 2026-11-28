import { DEFAULTS, getConfig } from '../../src/config';
import { CONFIG_KEY } from '../../src/meta';
import { createMockCds } from '../helpers/mock-cds';

describe('getConfig', () => {
  it('returns defaults when no configuration is present', () => {
    const { cds } = createMockCds();

    expect(getConfig(cds)).toEqual(DEFAULTS);
  });

  it('reads a top-level cds.<key> section', () => {
    const { cds } = createMockCds({ root: { [CONFIG_KEY]: { enabled: false } } });

    expect(getConfig(cds).enabled).toBe(false);
  });

  it('reads the conventional cds.requires.<key> section', () => {
    const { cds } = createMockCds({
      requires: { [CONFIG_KEY]: { enabled: false, demoHeader: 'x-demo' } },
    });

    expect(getConfig(cds)).toMatchObject({ enabled: false, demoHeader: 'x-demo' });
  });

  it('prefers cds.requires over the top-level section', () => {
    const { cds } = createMockCds({
      root: { [CONFIG_KEY]: { enabled: true, demoHeader: 'x-root' } },
      requires: { [CONFIG_KEY]: { enabled: false } },
    });

    expect(getConfig(cds)).toMatchObject({ enabled: false, demoHeader: 'x-root' });
  });

  it('ignores invalid values instead of trusting them', () => {
    const { cds } = createMockCds({
      requires: {
        [CONFIG_KEY]: { enabled: 'yes', demoHeader: '   ' },
      },
    });

    expect(getConfig(cds)).toEqual(DEFAULTS);
  });

  it('ignores non-object configuration sections', () => {
    const { cds } = createMockCds({
      root: { [CONFIG_KEY]: 'invalid' },
      requires: { [CONFIG_KEY]: ['invalid'] },
    });

    expect(getConfig(cds)).toEqual(DEFAULTS);
  });

  it('trims header names and accepts an explicit false', () => {
    const { cds } = createMockCds({
      root: { [CONFIG_KEY]: { demoHeader: '  x-demo  ' } },
      requires: { [CONFIG_KEY]: { demoHeader: false } },
    });

    expect(getConfig(cds).demoHeader).toBe(false);
  });

  it('exposes frozen defaults', () => {
    expect(Object.isFrozen(DEFAULTS)).toBe(true);
  });
});
