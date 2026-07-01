import axios from 'axios';

const NEXT_PUBLIC_API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

const axiosInstance = axios.create({
    baseURL: NEXT_PUBLIC_API_BASE_URL,
    withCredentials: true,
});

axiosInstance.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('jwt') || getAccessTokenCookie();
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

let isRefreshing = false;
let failedQueue: { resolve: (value?: any) => void; reject: (reason?: any) => void; }[] = [];

const processQueue = (error: any, token: string|null = null) =>{
    failedQueue.forEach(prom => {
        if (error) {
            prom.reject(error)
        } else {
            prom.resolve(token)
        }
    });
    failedQueue = [];
}

axiosInstance.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && originalRequest.url !== '/auth/refresh' && !originalRequest._retry) {
            if (isRefreshing) {
                return new Promise((resolve, reject) => {
                    failedQueue.push({ resolve, reject });
                })
                    .then(newToken => {
                        originalRequest.headers['Authorization'] = 'Bearer ' + newToken;
                        return axiosInstance(originalRequest);
                    })
                    .catch(err => {
                        return Promise.reject(err);
                    });
            }

            originalRequest._retry = true;
            isRefreshing = true;

            try {
                const {data} = await axiosInstance.post('/auth/refresh');

                localStorage.setItem('jwt', data.accessToken);
                setAccessTokenCookie(data.accessToken);

                axiosInstance.defaults.headers.common['Authorization'] = 'Bearer ' + data.accessToken;
                originalRequest.headers['Authorization'] = 'Bearer ' + data.accessToken;

                processQueue(null, data.accessToken);
                return axiosInstance(originalRequest);
            } catch (refreshError: any){
                processQueue(refreshError, null);
                console.error('Невозможно выполнить refresh токена:', refreshError);

                localStorage.removeItem('jwt');
                removeAccessTokenCookie();
                localStorage.removeItem('user');
                localStorage.removeItem('userRole');

                if (typeof window !== 'undefined') {
                    const loginUrl = new URL('/auth', window.location.origin);
                    loginUrl.searchParams.set('session_expired', 'true');
                    window.location.href = loginUrl.toString();
                }
                return Promise.reject(refreshError);
            } finally {
                isRefreshing = false;
            }
        }
        return Promise.reject(error);
    }
);

export function setAccessTokenCookie(token: string, expirationInSeconds: number = 3600 * 24) { // По умолчанию 1 день
    document.cookie = `accessToken=${token}; path=/; max-age=${expirationInSeconds}; SameSite=Lax; ${window.location.protocol === 'https:' ? 'Secure;' : ''}`;
}

export function getAccessTokenCookie(): string | null {
    const nameEQ = "accessToken=";
    const ca = document.cookie.split(';');
    for(let i = 0; i < ca.length; i++) {
        let c = ca[i];
        while (c.charAt(0) === ' ') c = c.substring(1, c.length);
        if (c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length, c.length);
    }
    return null;
}

export function removeAccessTokenCookie() {
    document.cookie = 'accessToken=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT; SameSite=Lax;';
}


export default axiosInstance;
