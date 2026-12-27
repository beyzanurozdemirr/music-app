import { useFavorites } from '../context/FavoritesContext';

function SongCard({ song, onPlay }) {
    const { isFavorite, toggleFavorite } = useFavorites();
    const favorite = isFavorite(song.id);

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
                    color: favorite ? '#e91e63' : '#888',
                }}
            >
                {favorite ? '♥' : '♡'}
            </button>
            <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 'bold' }}>{song.title}</div>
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