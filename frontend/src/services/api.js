import axios from 'axios';

// Django backend'imizin adresi. REACT_APP_API_URL tanımlı değilse yerel sunucu kullanılır
const API_BASE_URL = (process.env.REACT_APP_API_URL || 'http://127.0.0.1:8000/api').replace(/\/+$/, '');

const api = axios.create({
    baseURL: API_BASE_URL,
});

// Her istek gönderilmeden önce çalışır: eğer bir token varsa, otomatik olarak ekler
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Aynı anda birden fazla istek 401 alırsa token yalnızca bir kez yenilensin
let refreshPromise = null;

function refreshAccessToken() {
    if (!refreshPromise) {
        refreshPromise = axios
            .post(`${API_BASE_URL}/auth/login/refresh/`, {
                refresh: localStorage.getItem('refresh_token'),
            })
            .then((res) => {
                localStorage.setItem('access_token', res.data.access);
            })
            .finally(() => {
                refreshPromise = null;
            });
    }
    return refreshPromise;
}

// Token'ın süresi dolduysa yenileyip isteği bir kez daha dener
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const { config, response } = error;
        const canRetry =
            response?.status === 401 &&
            config &&
            !config._retried &&
            !config.url.startsWith('/auth/') &&
            localStorage.getItem('refresh_token');

        if (!canRetry) return Promise.reject(error);

        config._retried = true;
        try {
            // Bu istek beklerken token zaten yenilendiyse tekrar yenileme
            const currentToken = localStorage.getItem('access_token');
            if (config.headers.Authorization === `Bearer ${currentToken}`) {
                await refreshAccessToken();
            }
        } catch (refreshError) {
            // Refresh token da geçersizse oturumu kapatıp girişe yönlendir
            if (refreshError.response?.status === 401) {
                localStorage.removeItem('access_token');
                localStorage.removeItem('refresh_token');
                localStorage.removeItem('username');
                window.location.assign('/login');
            }
            return Promise.reject(error);
        }
        return api(config);
    }
);

export default api;
