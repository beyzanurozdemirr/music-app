import { usePlayer } from '../context/PlayerContext';
import { useFavorites } from '../context/FavoritesContext';
import SongCard from '../components/SongCard';

function Favorites() {
    const { favorites, loading } = useFavorites();
    const { playSong } = usePlayer();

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