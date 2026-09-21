import { useContext } from "react";
import { AuthProvider } from "../context/AuthContext";
import useStorage from "./useStorage";
import { IUser } from "../pages/home/HomePage";

// NOTE: optimally move this into a separate file
// export interface User {
//     id: string;
//     name: string;
//     email: string;
//     authToken?: string;
// }

export const useUser = () => {
    const { uid, setUid } = useContext(AuthProvider);
    const { setStorageUserAuth, removeStorageUserAuth } = useStorage

    // const { setItem } = useLocalStorage();

    const addUser = async (user: string | null) => {
        setUid(user);
        if (user !== null) {
            window.localStorage.setItem("userId", user)
        }
        await setStorageUserAuth(user);
    };

    const removeUser = async () => {
        setUid(null);
        window.localStorage.removeItem("userId")
        await removeStorageUserAuth()
    };

    return { uid, addUser, removeUser, setUid };
};