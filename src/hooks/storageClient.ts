import { Storage } from '@ionic/storage';

const storage = new Storage();
let initPromise: Promise<Storage> | null = null;

export const ensureStorage = async () => {
  if (!initPromise) {
    initPromise = storage.create();
  }
  return await initPromise;
};

export default storage;
