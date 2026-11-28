import { isRecord } from '../../src/utils';

describe('isRecord', () => {
  it.each([{}, { a: 1 }, Object.create(null)])('accepts object records', (value) => {
    expect(isRecord(value)).toBe(true);
  });

  it.each([null, undefined, [], 'text', 1, true, () => undefined])('rejects %p', (value) => {
    expect(isRecord(value)).toBe(false);
  });
});
