import storage, { ensureStorage } from "../hooks/storageClient";

const LOCAL_UID_KEY = "userId";

export const readLocalUid = (): string | null => {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(LOCAL_UID_KEY);
};

export const writeLocalUid = (uid: string | null) => {
  if (typeof window === "undefined") return;
  if (uid === null || uid === "") {
    window.localStorage.removeItem(LOCAL_UID_KEY);
  } else {
    window.localStorage.setItem(LOCAL_UID_KEY, uid);
  }
};

/**
 * Single write path for auth uid across localStorage + Ionic Storage.
 * - localStorage `userId` + Ionic `user-auth`: string gate for React auth
 * - Ionic `user`: API uid (number when numeric)
 */
export const syncSessionUid = async (uid: string | number | null) => {
  await ensureStorage();
  if (uid === null || uid === undefined || uid === "") {
    writeLocalUid(null);
    await storage.remove("user");
    await storage.remove("user-auth");
    return null;
  }

  const asString = String(uid);
  writeLocalUid(asString);
  await storage.set("user-auth", asString);

  const asNumber = Number(uid);
  await storage.set("user", Number.isFinite(asNumber) && asString.trim() !== "" ? asNumber : uid);
  return asString;
};

export const clearSessionUid = async () => {
  await syncSessionUid(null);
};

export const hydrateSessionUid = async (): Promise<string | null> => {
  await ensureStorage();
  const local = readLocalUid();
  if (local) {
    await syncSessionUid(local);
    return local;
  }

  const storedUser = await storage.get("user");
  if (storedUser !== null && storedUser !== undefined && storedUser !== "") {
    return syncSessionUid(storedUser);
  }

  const storedAuth = await storage.get("user-auth");
  if (storedAuth) {
    return syncSessionUid(storedAuth);
  }

  return null;
};
