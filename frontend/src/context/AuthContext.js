import { createContext, useState, useContext } from 'react';
import api from '../services/api';

// Context'i oluşturuyoruz
const AuthContext = createContext();

// Uygulamanın her yerinde kullanacağımız hook (kısayol fonksiyon)
export function useAuth() {
    return useContext(AuthContext);
}

// Uygulamayı sarmalayacak (wrap edecek) Provider component'i
export function AuthProvider({ children }) {
    // Uygulama ilk açıldığında, localStorage'da token var mı diye bakıyoruz
    const [user, setUser] = useState(() => {
        const token = localStorage.getItem('access_token');
        return token ? { username: localStorage.getItem('username') } : null;
    });

    // Giriş fonksiyonu
    async function login(username, password) {
        const response = await api.post('/auth/login/', { username, password });
        localStorage.setItem('access_token', response.data.access);
        localStorage.setItem('refresh_token', response.data.refresh);
        localStorage.setItem('username', username);
        setUser({ username });
    }

    // Kayıt fonksiyonu
    async function register(username, email, password, password2) {
        await api.post('/auth/register/', { username, email, password, password2 });
        // Kayıt sonrası otomatik giriş yapalım
        await login(username, password);
    }

    // Çıkış fonksiyonu
    function logout() {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('username');
        setUser(null);
    }

    const value = { user, login, register, logout };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}