export type StorageResult<T = undefined> =
  | { ok: true; value: T }
  | { ok: false; error: string };

export type StringStorageAdapter = {
  getItem: (key: string) => Promise<string | null>;
  setItem: (key: string, value: string) => Promise<void>;
  removeItem: (key: string) => Promise<void>;
};

export function createStorageHelpers(
  storage: StringStorageAdapter,
  warn: (message: string) => void = (message) => console.warn(message),
) {
  return {
    async readStorage<T>(key: string): Promise<StorageResult<T | null>> {
      try {
        const rawValue = await storage.getItem(key);
        if (rawValue === null) {
          return { ok: true, value: null };
        }

        try {
          return { ok: true, value: JSON.parse(rawValue) as T };
        } catch (error) {
          const message =
            error instanceof Error
              ? error.message
              : 'Stored value is invalid JSON';
          warn(`Could not parse AsyncStorage value "${key}": ${message}`);
          return { ok: false, error: message };
        }
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Failed to read AsyncStorage';
        warn(`Could not read AsyncStorage key "${key}": ${message}`);
        return { ok: false, error: message };
      }
    },

    async writeStorage<T>(key: string, value: T): Promise<StorageResult> {
      try {
        const serialized = JSON.stringify(value);
        if (serialized === undefined) {
          throw new Error('Value is not JSON serializable');
        }
        await storage.setItem(key, serialized);
        return { ok: true, value: undefined };
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Failed to write AsyncStorage';
        warn(`Could not write AsyncStorage key "${key}": ${message}`);
        return { ok: false, error: message };
      }
    },

    async removeStorage(key: string): Promise<StorageResult> {
      try {
        await storage.removeItem(key);
        return { ok: true, value: undefined };
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Failed to remove AsyncStorage';
        warn(`Could not remove AsyncStorage key "${key}": ${message}`);
        return { ok: false, error: message };
      }
    },
  };
}
