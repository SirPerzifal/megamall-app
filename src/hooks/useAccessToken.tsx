import { postRequest } from "../service/axios-api";
import storage, { ensureStorage } from "./storageClient";

let inFlightAccessTokenPromise: Promise<string | undefined> | null = null;

const AccessToken = async () => {
    if (inFlightAccessTokenPromise) {
        return inFlightAccessTokenPromise;
    }

    inFlightAccessTokenPromise = (async () => {
        try {
            const client_id = import.meta.env.VITE_API_CLIENT_ID;
            const client_secret = import.meta.env.VITE_API_CLIENT_SECRET;

            if (!client_id || !client_secret) {
                console.error(
                    "Missing VITE_API_CLIENT_ID / VITE_API_CLIENT_SECRET. Copy .env.example to .env"
                );
                return;
            }

            const data = {
                client_id,
                client_secret,
            };

            const res = await postRequest('/access-token', data);
            const token = res?.data?.result?.access_token;
            if (token !== undefined) {
                await ensureStorage();
                await storage.set('token', token);
                return token;
            }
        } catch (error) {
            console.error("AccessToken fetch failed:", error);
        } finally {
            inFlightAccessTokenPromise = null;
        }
    })();

    return inFlightAccessTokenPromise;
};

export default AccessToken;
