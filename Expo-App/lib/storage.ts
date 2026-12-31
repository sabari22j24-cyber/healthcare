import AsyncStorage from '@react-native-async-storage/async-storage';
import { createStorageHelpers } from './storageCore';

export type { StorageResult, StringStorageAdapter } from './storageCore';

const storageHelpers = createStorageHelpers(AsyncStorage);

export const readStorage = storageHelpers.readStorage;
export const writeStorage = storageHelpers.writeStorage;
export const removeStorage = storageHelpers.removeStorage;
