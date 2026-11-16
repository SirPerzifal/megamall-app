import { useContext } from "react";
import { AuthProvider } from "../context/AuthContext";
import { clearSessionUid, syncSessionUid } from "../utils/sessionUid";

export const useUser = () => {
    const { uid, setUid, setIsGuest } = useContext(AuthProvider);

    const addUser = async (user: string | null) => {
        const next = await syncSessionUid(user);
        setUid(next);
    };

    const removeUser = async () => {
        await clearSessionUid();
        sessionStorage.removeItem("isGuest");
        setIsGuest(false);
        setUid(null);
    };

    return { uid, addUser, removeUser, setUid };
};
