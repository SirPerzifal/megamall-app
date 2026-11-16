import { createContext } from "react";
import { readLocalUid } from "../utils/sessionUid";

interface AuthContext {
  uid: string | null;
  setUid: (uid: string | null) => void;
  isGuest: boolean;
  setIsGuest: (isGuest: boolean) => void;
}

export const AuthProvider = createContext<AuthContext>({
  uid: readLocalUid(),
  setUid: () => {},
  isGuest: false,
  setIsGuest: () => {},
});
