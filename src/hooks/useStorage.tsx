import { postRequest } from "../service/axios-api";
import { Storage } from '@ionic/storage';
import AccessToken from "./useAccessToken";
import { IUser } from "../pages/home/HomePage";
const storage = new Storage();
let initPromise: Promise<Storage> | null = null;
const ensureStorage = async () => {
    if (!initPromise) {
        initPromise = storage.create();
    }
    return await initPromise;
};

const StorageAccessToken = async () => {
    try {
        await ensureStorage();
        let token = await storage.get('token');

        const hoursNow = new Date().getHours()
        const dateNow = new Date().getDate()
        const tokenExpiry = await storage.get('token-expiry')

        if (tokenExpiry != null) {
            if (hoursNow > tokenExpiry.split("-")[1] || dateNow > tokenExpiry.split("-")[0]) {
                token = await AccessToken()
                const hours = [0, 1].map(function (toAdd) { return (hoursNow + toAdd * 6) % 24; });
                const tokenExpiration = `${dateNow}-${hours[hours.length - 1]}`
                await storage.set('token-expiry', tokenExpiration)
            }
        }

        if (!token) {
            token = await AccessToken()
            return token
        }
        return token
    } catch (error) {
        return false
    }
};

const StorageUser = async () => {
    try {
        const uid = await storage.get('user');
        return uid
    } catch (error) {
        return false
    }
};

const setStorageUser = async (uid: number) => {
    try {
        await storage.set('user', uid);
    } catch (error) {
        return false
    }
}

const StorageUserAuth = async () => {
    try {
        const user = await storage.get('user-auth');
        if (user) {
            return user
        }
    } catch (error) {
        return false
    }
};

const setStorageUserAuth = async (user: string | null) => {
    try {
        await storage.set('user-auth', user);
    } catch (error) {
        return false
    }
}

const removeStorageUserAuth = async () => {
    try {
        await storage.remove('user-auth');
    } catch (error) {
        return false
    }
}

const setStorageUserData = async (user: IUser) => {
    try {
        await storage.set('user-data', user)
    } catch (error) {
        return false
    }
}

const StorageUserData = async () => {
    try {
        const user = await storage.get('user-data');
        return user
    } catch (error) {
        return false
    }
}

const setStorageHomeBanner = async (banner: Array<Object>) => {
    try {
        await storage.set('home-banner', banner)
    } catch (error) {
        return false
    }
}

const StorageHomeBanner = async () => {
    try {
        const banner = await storage.get('home-banner');
        return banner
    } catch (error) {
        return false
    }
}

const setStorageHomePromotions = async (promotions: Array<Object>) => {
    try {
        await storage.set('home-promotions', promotions)
    } catch (error) {
        return false
    }
}

const StorageHomePromotions = async (isLimited: boolean) => {
    try {
        const promotions = await storage.get('home-promotions');
        if (isLimited && promotions !== null) {
            return promotions.filter((val: any, i: any) => i < 5)
        }
        return promotions
    } catch (error) {
        return false
    }
}

const setStorageHeader = async (headerSrc: string) => {
    try {
        await storage.set('home-header', headerSrc)
    } catch (error) {
        return false
    }
}

const StorageHeader = async () => {
    try {
        const headerSrc = await storage.get('home-header');
        return headerSrc
    } catch (error) {
        return false
    }
}


const setStorageHomePointItems = async (items: Array<Object>) => {
    try {
        await storage.set('home-point-items', items)
    } catch (error) {
        return false
    }
}

const StorageHomePointItems = async (isLimited: boolean) => {
    try {
        const items = await storage.get('home-point-items');
        if (isLimited && items !== null) {
            return items.filter((val: any, i: any) => i < 5)
        }
        return items
    } catch (error) {
        return false
    }
}

const setStoragePrivileges = async (privileges: Array<Object>) => {
    try {
        await storage.set('privileges', privileges)
    } catch (error) {
        return false
    }
}

const StoragePrivileges = async () => {
    try {
        const privileges = await storage.get('privileges');
        return privileges
    } catch (error) {
        return false
    }
}

const setStoragePrivilegesCategories = async (categories: Array<string>) => {
    try {
        await storage.set('privileges-categories', categories)
    } catch (error) {
        return false
    }
}

const StoragePrivilegesCategories = async () => {
    try {
        const categories = await storage.get('privileges-categories');
        return categories
    } catch (error) {
        return false
    }
}

const setStorageFacilities = async (facilities: Array<Object>) => {
    try {
        await storage.set('facilities', facilities)
    } catch (error) {
        return false
    }
}

const StorageFacilities = async () => {
    try {
        const facilities = await storage.get('facilities');
        return facilities
    } catch (error) {
        return false
    }
}

const setStorageCategories = async (categories: Array<Object>) => {
    try {
        await storage.set('ecommerce-categories', categories)
    } catch (error) {
        return false
    }
}

const StorageCategories = async () => {
    try {
        const categories = await storage.get('ecommerce-categories');
        return categories
    } catch (error) {
        return false
    }
}

const setStorageFacilitiesCategories = async (categories: Array<Object>) => {
    try {
        await storage.set('facilities-categories', categories)
    } catch (error) {
        return false
    }
}

const StorageFacilitiesCategories = async () => {
    try {
        const categories = await storage.get('facilities-categories');
        return categories
    } catch (error) {
        return false
    }
}

const setStoragePointHistories = async (pointHistories: Array<Object>) => {
    try {
        await storage.set('point-histories', pointHistories)
    } catch (error) {
        return false
    }
}

const StoragePointHistories = async () => {
    try {
        const pointHistories = await storage.get('point-histories');
        return pointHistories
    } catch (error) {
        return false
    }
}


const setStorageTenants = async (tenants: Array<Object>) => {
    try {
        await storage.set('tenants', tenants)
    } catch (error) {
        return false
    }
}

const StorageTenants = async () => {
    try {
        const tenants = await storage.get('tenants');
        return tenants
    } catch (error) {
        return false
    }
}


const setStorageUserQr = async (source: string) => {
    try {
        await storage.set('user-qr', source)
    } catch (error) {
        return false
    }
}

const StorageUserQr = async () => {
    try {
        const qrSource = await storage.get('user-qr');
        return qrSource
    } catch (error) {
        return false
    }
}


const clearStorage = async () => {
    try {
        await storage.clear()
        return true
    } catch (error) {
        return false
    }
}

const checkStorage = async () => {
    try {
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
    setStorageHomeBanner,
    StorageHomeBanner,
    setStorageHomePromotions,
    StorageHomePromotions,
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
    StorageHeader
}

// const useStorage = () => {
//     return (
//     )
// }

export default useStorage