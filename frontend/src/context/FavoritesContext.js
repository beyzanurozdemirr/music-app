import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';
import { describeError } from '../services/errors';
import { useAuth } from './AuthContext';

const FavoritesContext = createContext();

export function useFavorites() {
    return useContext(FavoritesContext);
}

async function fetchFavorites() {
    const res = await api.get('/favorites/');
    return res.data;
}

// Favori listesini tek yerde tutar; böylece her SongCard ayrı istek atmaz
export function FavoritesProvider({ children }) {
    const { user } = useAuth();
    const [favorites, setFavorites] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(''); // Liste yüklenemediyse nedeni
    const [actionError, setActionError] = useState(''); // Ekleme/çıkarma başarısızsa nedeni
    const [attempt, setAttempt] = useState(0); // Artınca liste yeniden çekilir

    // Kullanıcı giriş yaptığında favorilerini çek, çıkış yaptığında temizle
    useEffect(() => {
        let ignore = false; // Kullanıcı değiştiyse eski isteğin cevabını yok say
        setFavorites([]);
        setError('');
        if (!user) return;

        setLoading(true);
        fetchFavorites()
            .then((data) => {
                if (!ignore) setFavorites(data);
            })
            .catch((err) => {
                if (!ignore) setError(describeError(err, 'Favoriler yüklenemedi.'));
            })
            .finally(() => {
                if (!ignore) setLoading(false);
            });
        return () => {
            ignore = true;
        };
    }, [user, attempt]);

    // Uyarı birkaç saniye sonra kendiliğinden kapansın
    useEffect(() => {
        if (!actionError) return;
        const timer = setTimeout(() => setActionError(''), 5000);
        return () => clearTimeout(timer);
    }, [actionError]);

    function reload() {
        setAttempt((prev) => prev + 1);
    }

    function isFavorite(songId) {
        return favorites.some((fav) => fav.song.id === songId);
    }

    async function toggleFavorite(songId) {
        const existing = favorites.find((fav) => fav.song.id === songId);
        setActionError('');
        try {
            if (existing) {
                await api.delete(`/favorites/${existing.id}/`);
                setFavorites((prev) => prev.filter((fav) => fav.id !== existing.id));
            } else {
                const res = await api.post('/favorites/', { song_id: songId });
                setFavorites((prev) => [...prev, res.data]);
            }
        } catch (err) {
            const message = describeError(err, 'Favori işlemi yapılamadı.');
            // Liste sunucudakinden farklı kalmış olabilir (örn. başka sekmede değişti), tazele
            try {
                const data = await fetchFavorites();
                setFavorites(data);
                setError('');
                // Şarkı zaten istenen durumdaysa kullanıcıyı uyarmaya gerek yok
                const isNowFavorite = data.some((fav) => fav.song.id === songId);
                if (isNowFavorite === !existing) return;
            } catch {
                // Liste de alınamadı; aşağıdaki mesaj nedeni zaten söylüyor
            }
            setActionError(message);
        }
    }

    const value = { favorites, loading, error, reload, isFavorite, toggleFavorite };

    return (
        <FavoritesContext.Provider value={value}>
            {children}
            {actionError && <div role="alert" className="toast">{actionError}</div>}
        </FavoritesContext.Provider>
    );
}
