import AccessToken from "./useAccessToken";
import { IUser } from "../pages/home/HomePage";
import storage, { ensureStorage } from "./storageClient";
import { clearSessionUid, syncSessionUid, writeLocalUid } from "../utils/sessionUid";

let inFlightStorageTokenPromise: Promise<string> | null = null;

const StorageAccessToken = async (): Promise<string> => {
    if (inFlightStorageTokenPromise) {
        return inFlightStorageTokenPromise;
    }

    inFlightStorageTokenPromise = (async () => {
        try {
            await ensureStorage();
            let token = await storage.get('token');
            const tokenExpiry = await storage.get('token-expiry');

            if (tokenExpiry != null) {
                const isExpired = typeof tokenExpiry === 'number'
                    ? Date.now() > tokenExpiry
                    : false;
                if (isExpired) {
                    const refreshedToken = await AccessToken();
                    if (refreshedToken) {
                        token = refreshedToken;
                        await storage.set('token-expiry', Date.now() + 6 * 3600 * 1000);
                    }
                }
            }

            if (!token) {
                token = await AccessToken();
                if (token) {
                    await storage.set('token-expiry', Date.now() + 6 * 3600 * 1000);
                }
                return (token || '') as string;
            }
            return (token || '') as string;
        } catch (error) {
            return '';
        } finally {
            inFlightStorageTokenPromise = null;
        }
    })();

    return inFlightStorageTokenPromise;
};

const StorageUser = async () => {
    try {
        await ensureStorage();
        const uid = await storage.get('user');
        return uid ?? null
    } catch (error) {
        return null
    }
};

const setStorageUser = async (uid: number | string) => {
    try {
        await syncSessionUid(uid);
    } catch (error) {
        return false
    }
}

const StorageUserAuth = async () => {
    try {
        await ensureStorage();
        const user = await storage.get('user-auth');
        return user ?? null
    } catch (error) {
        return null
    }
};

const setStorageUserAuth = async (user: string | null) => {
    try {
        await syncSessionUid(user);
    } catch (error) {
        return false
    }
}

const removeStorageUserAuth = async () => {
    try {
        await clearSessionUid();
    } catch (error) {
        return false
    }
}

const setStorageUserData = async (user: IUser) => {
    try {
        await ensureStorage();
        await storage.set('user-data', user)
    } catch (error) {
        return false
    }
}

const StorageUserData = async () => {
    try {
        await ensureStorage();
        const user = await storage.get('user-data');
        return user ?? null
    } catch (error) {
        return null
    }
}

const removeStorageUserData = async () => {
    try {
        await ensureStorage();
        await storage.remove('user-data');
        await storage.remove('user-qr');
    } catch (error) {
        return false
    }
}

const setStorageHomeBanner = async (banner: Array<Object>) => {
    try {
        await ensureStorage();
        await storage.set('home-banner', banner)
    } catch (error) {
        return false
    }
}

const StorageHomeBanner = async () => {
    try {
        await ensureStorage();
        const banner = await storage.get('home-banner');
        return banner ?? null
    } catch (error) {
        return null
    }
}

const setStorageHomePromotions = async (promotions: Array<Object>) => {
    try {
        await ensureStorage();
        await storage.set('home-promotions', promotions)
    } catch (error) {
        return false
    }
}

const StorageHomePromotions = async (isLimited: boolean) => {
    try {
        await ensureStorage();
        const promotions = await storage.get('home-promotions');
        if (isLimited && promotions !== null && Array.isArray(promotions)) {
            return promotions.filter((val: any, i: any) => i < 5)
        }
        return promotions ?? null
    } catch (error) {
        return null
    }
}

const setStorageAllPromotions = async (promotions: Array<Object>) => {
    try {
        await ensureStorage();
        await storage.set('all-promotions', promotions)
    } catch (error) {
        return false
    }
}

const StorageAllPromotions = async () => {
    try {
        await ensureStorage();
        const promotions = await storage.get('all-promotions');
        return promotions ?? null
    } catch (error) {
        return null
    }
}

const setStorageHeader = async (headerSrc: string) => {
    try {
        await ensureStorage();
        await storage.set('home-header', headerSrc)
    } catch (error) {
        return false
    }
}

const StorageHeader = async () => {
    try {
        await ensureStorage();
        const headerSrc = await storage.get('home-header');
        return headerSrc ?? null
    } catch (error) {
        return null
    }
}


const setStorageHomePointItems = async (items: Array<Object>) => {
    try {
        await ensureStorage();
        await storage.set('home-point-items', items)
    } catch (error) {
        return false
    }
}

const StorageHomePointItems = async (isLimited: boolean) => {
    try {
        await ensureStorage();
        const items = await storage.get('home-point-items');
        if (isLimited && items !== null && Array.isArray(items)) {
            return items.filter((val: any, i: any) => i < 5)
        }
        return items ?? null
    } catch (error) {
        return null
    }
}

const setStoragePrivileges = async (privileges: Array<Object>) => {
    try {
        await ensureStorage();
        await storage.set('privileges', privileges)
    } catch (error) {
        return false
    }
}

const StoragePrivileges = async () => {
    try {
        await ensureStorage();
        const privileges = await storage.get('privileges');
        return privileges ?? null
    } catch (error) {
        return null
    }
}

const setStoragePrivilegesCategories = async (categories: Array<string>) => {
    try {
        await ensureStorage();
        await storage.set('privileges-categories', categories)
    } catch (error) {
        return false
    }
}

const StoragePrivilegesCategories = async () => {
    try {
        await ensureStorage();
        const categories = await storage.get('privileges-categories');
        return categories ?? null
    } catch (error) {
        return null
    }
}

const setStorageFacilities = async (facilities: Array<Object>) => {
    try {
        await ensureStorage();
        await storage.set('facilities', facilities)
    } catch (error) {
        return false
    }
}

const StorageFacilities = async () => {
    try {
        await ensureStorage();
        const facilities = await storage.get('facilities');
        return facilities ?? null
    } catch (error) {
        return null
    }
}

const setStorageCategories = async (categories: Array<Object>) => {
    try {
        await ensureStorage();
        await storage.set('ecommerce-categories', categories)
    } catch (error) {
        return false
    }
}

const StorageCategories = async () => {
    try {
        await ensureStorage();
        const categories = await storage.get('ecommerce-categories');
        return categories ?? null
    } catch (error) {
        return null
    }
}

const setStorageFacilitiesCategories = async (categories: Array<Object>) => {
    try {
        await ensureStorage();
        await storage.set('facilities-categories', categories)
    } catch (error) {
        return false
    }
}

const StorageFacilitiesCategories = async () => {
    try {
        await ensureStorage();
        const categories = await storage.get('facilities-categories');
        return categories ?? null
    } catch (error) {
        return null
    }
}

const setStoragePointHistories = async (pointHistories: Array<Object>) => {
    try {
        await ensureStorage();
        await storage.set('point-histories', pointHistories)
    } catch (error) {
        return false
    }
}

const StoragePointHistories = async () => {
    try {
        await ensureStorage();
        const pointHistories = await storage.get('point-histories');
        return pointHistories ?? null
    } catch (error) {
        return null
    }
}


const setStorageTenants = async (tenants: Array<Object>) => {
    try {
        await ensureStorage();
        await storage.set('tenants', tenants)
    } catch (error) {
        return false
    }
}

const StorageTenants = async () => {
    try {
        await ensureStorage();
        const tenants = await storage.get('tenants');
        return tenants ?? null
    } catch (error) {
        return null
    }
}


const setStorageUserQr = async (source: string) => {
    try {
        await ensureStorage();
        await storage.set('user-qr', source)
    } catch (error) {
        return false
    }
}

const StorageUserQr = async () => {
    try {
        await ensureStorage();
        const qrSource = await storage.get('user-qr');
        return qrSource ?? null
    } catch (error) {
        return null
    }
}


const clearStorage = async () => {
    try {
        await ensureStorage();
        await storage.remove('user');
        await storage.remove('user-auth');
        await storage.remove('user-data');
        await storage.remove('user-qr');
        await storage.remove('point-histories');
        sessionStorage.removeItem('isGuest');
        writeLocalUid(null);
        return true;
    } catch (error) {
        return false;
    }
}

const checkStorage = async () => {
    try {
        await ensureStorage();
        storage.forEach((key, value, index) => {
            console.log(key, '====> KEY')
            console.log(value, '====> VALUE')
            console.log(index, '====> INDEX')
        });
    } catch (error) {
        return false
    }
}

const useStorage = {
    StorageAccessToken,
    StorageUser,
    setStorageUser,
    setStorageUserData,
    StorageUserData,
    removeStorageUserData,
    setStorageHomeBanner,
    StorageHomeBanner,
    setStorageHomePromotions,
    StorageHomePromotions,
    setStorageAllPromotions,
    StorageAllPromotions,
    setStorageUserQr,
    StorageUserQr,
    StoragePrivileges,
    setStoragePrivileges,
    clearStorage,
    checkStorage,
    setStorageFacilities,
    StorageFacilities,
    StoragePointHistories,
    setStoragePointHistories,
    StorageUserAuth,
    setStorageUserAuth,
    removeStorageUserAuth,
    setStorageCategories,
    StorageCategories,
    setStorageTenants,
    StorageTenants,
    setStorageFacilitiesCategories,
    StorageFacilitiesCategories,
    setStorageHomePointItems,
    StorageHomePointItems,
    StoragePrivilegesCategories,
    setStoragePrivilegesCategories,
    setStorageHeader,
    StorageHeader,
    ensureStorage,
}

export default useStorage;
