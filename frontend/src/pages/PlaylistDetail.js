import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import { usePlayer } from '../context/PlayerContext';
import { describeError } from '../services/errors';
import SongCard from '../components/SongCard';

function PlaylistDetail() {
    const { id } = useParams(); // URL'deki :id kısmını okuyoruz (örn. /playlists/3 -> id = "3")
    const [playlist, setPlaylist] = useState(null);
    const [allSongs, setAllSongs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const { playSong } = usePlayer();

    function loadPlaylist() {
        api.get(`/playlists/${id}/`)
            .then((res) => setPlaylist(res.data))
            .catch((err) => setError(describeError(err, 'Playlist yenilenemedi.')));
    }

    useEffect(() => {
        setLoading(true);
        setError('');
        setPlaylist(null);
        Promise.all([
            api.get(`/playlists/${id}/`),
            api.get('/songs/'),
        ])
            .then(([playlistRes, songsRes]) => {
                setPlaylist(playlistRes.data);
                setAllSongs(songsRes.data);
            })
            .catch((err) => setError(describeError(err, 'Playlist bulunamadı.')))
            .finally(() => setLoading(false));
    }, [id]);

    async function handleAddSong(songId) {
        setError('');
        try {
            await api.post(`/playlists/${id}/add_song/`, { song_id: songId });
            loadPlaylist();
        } catch (err) {
            setError(describeError(err, 'Şarkı eklenemedi.'));
        }
    }

    async function handleRemoveSong(songId) {
        setError('');
        try {
            await api.post(`/playlists/${id}/remove_song/`, { song_id: songId });
            loadPlaylist();
        } catch (err) {
            setError(describeError(err, 'Şarkı çıkarılamadı.'));
        }
    }

    async function handleRename() {
        const name = window.prompt('Playlist\'in yeni adı:', playlist.name)?.trim();
        if (!name || name === playlist.name) return;
        setError('');
        try {
            const res = await api.patch(`/playlists/${id}/`, { name });
            setPlaylist((prev) => ({ ...prev, name: res.data.name }));
        } catch (err) {
            setError(describeError(err, 'Playlist adı değiştirilemedi.'));
        }
    }

    if (loading) return <div style={{ padding: '20px', color: 'white' }}>Yükleniyor...</div>;
    if (!playlist) {
        return (
            <div style={{ padding: '20px', color: 'white' }}>
                <p role="alert">{error}</p>
                <Link to="/playlists">← Playlistlerime dön</Link>
            </div>
        );
    }

    // Playlist'te henüz olmayan şarkıları buluyoruz (ekleme listesi için)
    const playlistSongIds = playlist.songs.map((s) => s.id);
    const songsNotInPlaylist = allSongs.filter((s) => !playlistSongIds.includes(s.id));

    return (
        <div style={{ padding: '20px', paddingBottom: '120px', color: 'white' }}>
            <Link to="/playlists" style={{ color: '#1db954' }}>← Playlistlerime dön</Link>
            <h1>{playlist.name}</h1>
            <button onClick={handleRename}>Yeniden adlandır</button>
            <p style={{ color: '#aaa' }}>{playlist.song_count} şarkı</p>
            {error && <p role="alert" style={{ color: 'red' }}>{error}</p>}

            <h3 style={{ marginTop: '24px' }}>Şarkılar</h3>
            {playlist.songs.length === 0 && <p>Bu playlist'te henüz şarkı yok.</p>}
            {playlist.songs.map((song) => (
                <div key={song.id} style={{ display: 'flex', alignItems: 'center' }}>
                    <div style={{ flex: 1 }}>
                        <SongCard song={song} onPlay={(selected) => playSong(selected, playlist.songs)} />
                    </div>
                    <button
                        className="button-danger"
                        onClick={() => handleRemoveSong(song.id)}
                        style={{ marginLeft: '8px' }}
                    >
                        Çıkar
                    </button>
                </div>
            ))}

            <h3 style={{ marginTop: '32px' }}>Şarkı Ekle</h3>
            {songsNotInPlaylist.length === 0 && <p>Eklenebilecek başka şarkı yok.</p>}
            {songsNotInPlaylist.map((song) => (
                <div key={song.id} style={{ display: 'flex', alignItems: 'center' }}>
                    <div style={{ flex: 1 }}>
                        <SongCard song={song} onPlay={playSong} />
                    </div>
                    <button onClick={() => handleAddSong(song.id)} style={{ marginLeft: '8px' }}>
                        Ekle
                    </button>
                </div>
            ))}
        </div>
    );
}

export default PlaylistDetail;