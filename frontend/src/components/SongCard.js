import { useFavorites } from '../context/FavoritesContext';
import { usePlayer } from '../context/PlayerContext';

function SongCard({ song, onPlay }) {
    const { isFavorite, toggleFavorite } = useFavorites();
    const { currentSong } = usePlayer();
    const favorite = isFavorite(song.id);
    const isCurrent = currentSong?.id === song.id; // Player'da açık olan şarkı

    function handleFavoriteClick(e) {
        e.stopPropagation(); // Kalbe tıklayınca şarkının çalmaya başlamasını engelle
        toggleFavorite(song.id);
    }

    return (
        <div
            onClick={() => onPlay(song)}
            style={{
                display: 'flex',
                alignItems: 'center',
                padding: '10px',
                borderBottom: '1px solid #333',
                cursor: 'pointer',
            }}
        >
            <button
                onClick={handleFavoriteClick}
                aria-label={favorite ? 'Favorilerden çıkar' : 'Favorilere ekle'}
                style={{
                    background: 'none',
                    border: 'none',
                    fontSize: '18px',
                    cursor: 'pointer',
                    marginRight: '10px',
                    width: '46px', // Dolu ve boş kalbin genişliği farklı, yazı kaymasın
                    color: favorite ? '#e91e63' : '#888',
                }}
            >
                {favorite ? '♥' : '♡'}
            </button>
            <div style={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}>
                {/* Klavyeyle de seçilebilsin diye düğme; tıklama satırın onClick'ine ulaşıyor */}
                <button
                    className="song-title"
                    aria-current={isCurrent ? 'true' : undefined}
                    style={{ color: isCurrent ? '#1db954' : 'white' }}
                >
                    {song.title}
                </button>
                <div style={{ fontSize: '13px', color: '#aaa' }}>
                    {song.artist_name} {song.album_title ? `• ${song.album_title}` : ''}
                </div>
            </div>
            <div style={{ fontSize: '13px', color: '#aaa' }}>
                {formatDuration(song.duration)}
            </div>
        </div>
    );
}

function formatDuration(seconds) {
    if (!seconds) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export default SongCard;