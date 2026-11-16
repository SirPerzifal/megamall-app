import { useEffect } from "react";
import { useUser } from "./useUser";
import { hydrateSessionUid } from "../utils/sessionUid";

export const useAuth = () => {
    const { uid, addUser, removeUser, setUid } = useUser();

    useEffect(() => {
        let cancelled = false;
        (async () => {
            const hydrated = await hydrateSessionUid();
            if (!cancelled) {
                setUid(hydrated);
            }
        })();
        return () => {
            cancelled = true;
        };
    }, [setUid]);

    const login = async (user: string | null) => {
        await addUser(user);
    };

    const logout = async () => {
        await removeUser();
    };

    return { uid, login, logout, setUid };
};
