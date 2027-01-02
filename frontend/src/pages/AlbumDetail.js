import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import { usePlayer } from '../context/PlayerContext';
import { describeError } from '../services/errors';
import SongCard from '../components/SongCard';

function AlbumDetail() {
    const { id } = useParams();
    const [album, setAlbum] = useState(null);
    const [songs, setSongs] = useState([]);
    const [error, setError] = useState('');
    const { playSong } = usePlayer();

    useEffect(() => {
        let ignore = false; // Başka albüme geçildiyse eski isteğin cevabını yok say
        setAlbum(null);
        setError('');

        async function fetchAlbum() {
            try {
                const albumRes = await api.get(`/albums/${id}/`);
                const songsRes = await api.get(`/songs/?album=${id}`);
                if (ignore) return;
                setSongs(songsRes.data);
                setAlbum(albumRes.data);
            } catch (err) {
                if (!ignore) setError(describeError(err, 'Albüm bulunamadı.'));
            }
        }
        fetchAlbum();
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
    if (!album) return <div style={{ padding: '20px', color: 'white' }}>Yükleniyor...</div>;

    return (
        <div style={{ padding: '20px', paddingBottom: '120px', color: 'white' }}>
            <Link to="/">← Ana sayfaya dön</Link>
            <h1>{album.title}</h1>
            <p style={{ color: '#aaa' }}>
                {album.artist_name}
                {album.release_date ? ` • ${album.release_date.slice(0, 4)}` : ''}
                {` • ${songs.length} şarkı`}
            </p>
            {songs.length === 0 && <p>Bu albümde henüz şarkı yok.</p>}
            {songs.map((song) => (
                <SongCard key={song.id} song={song} onPlay={(selected) => playSong(selected, songs)} />
            ))}
        </div>
    );
}

export default AlbumDetail;
