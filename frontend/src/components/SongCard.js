import { useState, useEffect } from 'react';
import api from '../services/api';

function SongCard({ song, onPlay }) {
    const [isFavorite, setIsFavorite] = useState(false);
    const [favoriteId, setFavoriteId] = useState(null);

    // Bu şarkının favorilerde olup olmadığını kontrol et
    useEffect(() => {
        api.get('/favorites/')
            .then((res) => {
                const found = res.data.find((fav) => fav.song.id === song.id);
                if (found) {
                    setIsFavorite(true);
                    setFavoriteId(found.id);
                }
            })
            .catch((err) => console.error(err));
    }, [song.id]);

    async function toggleFavorite(e) {
        e.stopPropagation(); // Kalbe tıklayınca şarkının çalmaya başlamasını engelle
        try {
            if (isFavorite) {
                await api.delete(`/favorites/${favoriteId}/`);
                setIsFavorite(false);
                setFavoriteId(null);
            } else {
                const res = await api.post('/favorites/', { song_id: song.id });
                setIsFavorite(true);
                setFavoriteId(res.data.id);
            }
        } catch (err) {
            console.error('Favori işlemi başarısız:', err);
        }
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
                onClick={toggleFavorite}
                style={{
                    background: 'none',
                    border: 'none',
                    fontSize: '18px',
                    cursor: 'pointer',
                    marginRight: '10px',
                    color: isFavorite ? '#e91e63' : '#888',
                }}
            >
                {isFavorite ? '♥' : '♡'}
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