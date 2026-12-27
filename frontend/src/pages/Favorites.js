import { usePlayer } from '../context/PlayerContext';
import { useFavorites } from '../context/FavoritesContext';
import SongCard from '../components/SongCard';

function Favorites() {
    const { favorites, loading } = useFavorites();
    const { playSong } = usePlayer();

    const songs = favorites.map((fav) => fav.song);

    if (loading) return <div style={{ padding: '20px', color: 'white' }}>Yükleniyor...</div>;

    return (
        <div style={{ padding: '20px', paddingBottom: '100px', color: 'white' }}>
            <h1>Beğenilen Şarkılar</h1>
            {songs.length === 0 && <p>Henüz favori şarkın yok. Kalp ikonuna tıklayarak ekleyebilirsin.</p>}
            {songs.map((song) => (
                <SongCard key={song.id} song={song} onPlay={(selected) => playSong(selected, songs)} />
            ))}
        </div>
    );
}

export default Favorites;