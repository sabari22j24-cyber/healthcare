import { describe, expect, it, vi } from 'vitest';
import { createStorageHelpers } from './storageCore';

function createMemoryStorage() {
  const values = new Map<string, string>();
  return {
    values,
    adapter: {
      getItem: vi.fn(async (key: string) => values.get(key) ?? null),
      setItem: vi.fn(async (key: string, value: string) => {
        values.set(key, value);
      }),
      removeItem: vi.fn(async (key: string) => {
        values.delete(key);
      }),
    },
  };
}

describe('storage helpers', () => {
  it('writes and reads JSON values and removes keys', async () => {
    const memory = createMemoryStorage();
    const storage = createStorageHelpers(memory.adapter);
    const value = { enabled: true, count: 3 };

    expect(await storage.writeStorage('settings', value)).toEqual({
      ok: true,
      value: undefined,
    });
    expect(await storage.readStorage('settings')).toEqual({
      ok: true,
      value,
    });
    expect(await storage.removeStorage('settings')).toEqual({
      ok: true,
      value: undefined,
    });
    expect(await storage.readStorage('settings')).toEqual({
      ok: true,
      value: null,
    });
  });

  it('reports corrupt JSON and adapter failures without hiding them', async () => {
    const memory = createMemoryStorage();
    const warn = vi.fn();
    const storage = createStorageHelpers(memory.adapter, warn);
    memory.values.set('broken', '{');

    const corruptResult = await storage.readStorage('broken');
    expect(corruptResult.ok).toBe(false);
    expect(warn).toHaveBeenCalledOnce();

    memory.adapter.getItem.mockRejectedValueOnce(new Error('read failed'));
    expect(await storage.readStorage('unavailable')).toEqual({
      ok: false,
      error: 'read failed',
    });

    memory.adapter.setItem.mockRejectedValueOnce(new Error('write failed'));
    expect(await storage.writeStorage('unavailable', {})).toEqual({
      ok: false,
      error: 'write failed',
    });

    memory.adapter.removeItem.mockRejectedValueOnce(new Error('remove failed'));
    expect(await storage.removeStorage('unavailable')).toEqual({
      ok: false,
      error: 'remove failed',
    });
    expect(warn).toHaveBeenCalledTimes(4);
  });

  it('rejects values that cannot be represented as JSON', async () => {
    const storage = createStorageHelpers(createMemoryStorage().adapter, vi.fn());
    const result = await storage.writeStorage('undefined', undefined);

    expect(result).toMatchObject({
      ok: false,
      error: 'Value is not JSON serializable',
    });
  });
});
