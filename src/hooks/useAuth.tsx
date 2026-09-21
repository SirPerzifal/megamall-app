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

    const login = (user: string | null) => {
        addUser(user);
    };

    const logout = () => {
        removeUser();
    };

    return { uid, login, logout, setUid };
};
