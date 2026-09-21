import { postRequest } from "../service/axios-api";
import { Storage } from '@ionic/storage';

const storage = new Storage();
const AccessToken = async () => {
    try {
        const data = {
            client_id: "12345",
            client_secret: "123123123123"
        }

        const res = await postRequest('/access-token', data)
        const token = res?.data?.result?.access_token
        if (token !== undefined ) {
            await storage.create();
            await storage.remove('token');
            await storage.set('token', token);
            // await storage.set('token-expiry', )
            return token
        }
    } catch (error) {
    }
};

export default AccessToken;
