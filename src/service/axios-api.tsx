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

axiosClient.interceptors.response.use(function (response) {
    //Dispatch any action on success
    return response;
}, function (error) {
    if (error?.response?.status === 401) {
        console.log(error, 'check error api here')
        try {
            const token = AccessToken()
                .then(data => {console.log(data, 'check data here')})
                .catch(err => {console.log(err, 'check error here')})
            return token
        } catch (error) {
            console.log(error, 'error in here?')
        }
    }
    return Promise.reject(error);
});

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
