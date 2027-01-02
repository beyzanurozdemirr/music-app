import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import { usePlayer } from '../context/PlayerContext';
import { describeError } from '../services/errors';
import AlbumCard from '../components/AlbumCard';
import SongCard from '../components/SongCard';

function ArtistDetail() {
    const { id } = useParams();
    const [artist, setArtist] = useState(null);
    const [albums, setAlbums] = useState([]);
    const [songs, setSongs] = useState([]);
    const [error, setError] = useState('');
    const { playSong } = usePlayer();

    useEffect(() => {
        let ignore = false; // Başka sanatçıya geçildiyse eski isteğin cevabını yok say
        setArtist(null);
        setError('');

        async function fetchArtist() {
            try {
                const artistRes = await api.get(`/artists/${id}/`);
                const [albumsRes, songsRes] = await Promise.all([
                    api.get(`/albums/?artist=${id}`),
                    api.get(`/songs/?artist=${id}`),
                ]);
                if (ignore) return;
                setAlbums(albumsRes.data);
                setSongs(songsRes.data);
                setArtist(artistRes.data);
            } catch (err) {
                if (!ignore) setError(describeError(err, 'Sanatçı bulunamadı.'));
            }
        }
        fetchArtist();
        return () => {
            ignore = true;
        };
    }, [id]);

    if (error) {
        return (
            <div style={{ padding: '20px', color: 'white' }}>
                <p role="alert">{error}</p>
                <Link to="/">← Ana sayfaya dön</Link>
            </div>
        );
    }
    if (!artist) return <div style={{ padding: '20px', color: 'white' }}>Yükleniyor...</div>;

    return (
        <div style={{ padding: '20px', paddingBottom: '120px', color: 'white' }}>
            <Link to="/">← Ana sayfaya dön</Link>
            {artist.image && (
                <img
                    src={artist.image}
                    alt=""
                    style={{
                        display: 'block',
                        width: '140px',
                        height: '140px',
                        borderRadius: '50%',
                        objectFit: 'cover',
                        marginTop: '20px',
                    }}
                />
            )}
            <h1 style={{ overflowWrap: 'anywhere' }}>{artist.name}</h1>
            {artist.bio && <p style={{ color: '#aaa', whiteSpace: 'pre-line' }}>{artist.bio}</p>}

            <h2 style={{ marginTop: '30px' }}>Albümler</h2>
            <div style={{ whiteSpace: 'nowrap', overflowX: 'auto', paddingBottom: '10px' }}>
                {albums.length === 0 && <p>Bu sanatçının henüz albümü yok.</p>}
                {albums.map((album) => (
                    <AlbumCard key={album.id} album={album} />
                ))}
            </div>

            <h2 style={{ marginTop: '30px' }}>Şarkılar</h2>
            {songs.length === 0 && <p>Bu sanatçının henüz şarkısı yok.</p>}
            {songs.map((song) => (
                <SongCard key={song.id} song={song} onPlay={(selected) => playSong(selected, songs)} />
            ))}
        </div>
    );
}

export default ArtistDetail;
