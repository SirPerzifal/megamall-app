import { useEffect } from "react";
import { useUser } from "./useUser";
import useStorage from "./useStorage";

export const useAuth = () => {
    const { uid, addUser, removeUser, setUid } = useUser();

    useEffect(() => {
        const getUser = () => {
            const user = window.localStorage.getItem("userId")
            addUser(user)
        }
        getUser()
    }, []);

    const login = async (user: string | null) => {
        await addUser(user);
    };

    const logout = async () => {
        await removeUser();
    };

    return { uid, login, logout, setUid };
};
