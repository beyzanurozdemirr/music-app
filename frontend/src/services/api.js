import axios from 'axios';

// Django backend'imizin adresi
const API_BASE_URL = 'http://127.0.0.1:8000/api';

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

export default api;