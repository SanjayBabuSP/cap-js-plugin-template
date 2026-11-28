import '@cap-js/cds-test';
import cds from '@sap/cds';
import path from 'node:path';
import { PLUGIN_NAME } from '../../src/meta';

const APP_DIR = path.join(__dirname, '../app');

describe('Plugin integration', () => {
  const { GET } = (cds as any).test(APP_DIR);

  it('serves seeded data through OData', async () => {
    const res = await GET('/odata/v4/test/Items');

    expect(res.status).toBe(200);
    expect(res.data.value).toHaveLength(2);
    expect(res.data.value.map((item: { name: string }) => item.name)).toEqual(['Alpha', 'Beta']);
  });

  it('keeps the OData metadata endpoint intact', async () => {
    const res = await GET('/odata/v4/test/$metadata');

    expect(res.status).toBe(200);
    expect(res.data).toContain('EntityType');
  });

  it('loads the plugin and runs the configured demo hook', async () => {
    const res = await GET('/odata/v4/test/Items');

    expect(res.headers['x-cap-plugin-demo']).toBe(PLUGIN_NAME);
  });
});
