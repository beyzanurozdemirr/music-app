import { useEffect, useState } from 'react';
import api from '../services/api';
import { usePlayer } from '../context/PlayerContext';
import SongCard from '../components/SongCard';

function Favorites() {
    const [favorites, setFavorites] = useState([]);
    const [loading, setLoading] = useState(true);
    const { playSong } = usePlayer();

    useEffect(() => {
        api.get('/favorites/')
            .then((res) => setFavorites(res.data))
            .catch((err) => console.error(err))
            .finally(() => setLoading(false));
    }, []);

    if (loading) return <div style={{ padding: '20px', color: 'white' }}>Yükleniyor...</div>;

    return (
        <div style={{ padding: '20px', paddingBottom: '100px', color: 'white' }}>
            <h1>Beğenilen Şarkılar</h1>
            {favorites.length === 0 && <p>Henüz favori şarkın yok. Kalp ikonuna tıklayarak ekleyebilirsin.</p>}
            {favorites.map((fav) => (
                <SongCard key={fav.song.id} song={fav.song} onPlay={playSong} />
            ))}
        </div>
    );
}

export default Favorites;