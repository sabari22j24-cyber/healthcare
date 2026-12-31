import AsyncStorage from '@react-native-async-storage/async-storage';

export type StorageResult<T = undefined> =
  | { ok: true; value: T }
  | { ok: false; error: string };

export async function readStorage<T>(
  key: string,
): Promise<StorageResult<T | null>> {
  try {
    const rawValue = await AsyncStorage.getItem(key);
    if (rawValue === null) {
      return { ok: true, value: null };
    }

    try {
      return { ok: true, value: JSON.parse(rawValue) as T };
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Stored value is invalid JSON';
      console.warn(`Could not parse AsyncStorage value "${key}": ${message}`);
      return { ok: false, error: message };
    }
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Failed to read AsyncStorage';
    console.warn(`Could not read AsyncStorage key "${key}": ${message}`);
    return { ok: false, error: message };
  }
}

export async function writeStorage<T>(
  key: string,
  value: T,
): Promise<StorageResult> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
    return { ok: true, value: undefined };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Failed to write AsyncStorage';
    console.warn(`Could not write AsyncStorage key "${key}": ${message}`);
    return { ok: false, error: message };
  }
}

export async function removeStorage(key: string): Promise<StorageResult> {
  try {
    await AsyncStorage.removeItem(key);
    return { ok: true, value: undefined };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Failed to remove AsyncStorage';
    console.warn(`Could not remove AsyncStorage key "${key}": ${message}`);
    return { ok: false, error: message };
  }
}
