import axios from 'axios';
import AccessToken from '../hooks/useAccessToken';

const axiosClient = axios.create({
    // baseURL: 'http://192.168.1.102:8069/api/v1',
    baseURL: 'https://megamall.sgeede.com/api/v1',
    headers: {
        'Content-Type': 'application/json'
    },
    timeout: 10000,
    withCredentials: false
});

axiosClient.interceptors.response.use(
    function (response) {
        //Dispatch any action on success
        return response;
    },
    async function (error) {
        const originalRequest = error?.config;
        // Do not intercept auth endpoints to ensure callers receive the actual 401 error message
        const isAuthEndpoint =
            originalRequest?.url?.includes('/login') ||
            originalRequest?.url?.includes('/change-password') ||
            originalRequest?.url?.includes('/access-token');

        if (error?.response?.status === 401 && !originalRequest?._retry && !isAuthEndpoint) {
            originalRequest._retry = true;
            try {
                const newToken = await AccessToken();
                if (newToken) {
                    if (originalRequest.data && typeof originalRequest.data === 'string') {
                        try {
                            const parsed = JSON.parse(originalRequest.data);
                            if (parsed.access_token) {
                                parsed.access_token = newToken;
                                originalRequest.data = JSON.stringify(parsed);
                            }
                        } catch (e) {
                            // ignore json parse error
                        }
                    } else if (originalRequest.data && typeof originalRequest.data === 'object') {
                        if (originalRequest.data.access_token) {
                            originalRequest.data.access_token = newToken;
                        }
                    }
                    return axiosClient(originalRequest);
                }
            } catch (err) {
                console.log(err, 'failed to refresh token on 401');
            }
        }
        return Promise.reject(error);
    }
);

export async function getRequest(URL: string) {
    const response = await axiosClient.get(`${URL}`);
    return response;
}

export function postRequest(URL: string, payload: any) {
    return axiosClient.post(`${URL}`, payload).then(response => response);
}

export function putRequest(URL: string, payload: any) {
    return axiosClient.put(`${URL}`, payload).then(response => response);
}

export function deleteRequest(URL: string) {
    return axiosClient.delete(`${URL}`).then(response => response);
}
