import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

function Playlists() {
    const [playlists, setPlaylists] = useState([]);
    const [newName, setNewName] = useState('');
    const [loading, setLoading] = useState(true);

    function loadPlaylists() {
        api.get('/playlists/')
            .then((res) => setPlaylists(res.data))
            .catch((err) => console.error(err))
            .finally(() => setLoading(false));
    }

    useEffect(() => {
        loadPlaylists();
    }, []);

    async function handleCreate(e) {
        e.preventDefault();
        if (newName.trim() === '') return;
        try {
            await api.post('/playlists/', { name: newName });
            setNewName('');
            loadPlaylists(); // Listeyi tazele
        } catch (err) {
            console.error('Playlist oluşturulamadı:', err);
        }
    }

    async function handleDelete(id) {
        if (!window.confirm('Bu playlist\'i silmek istediğine emin misin?')) return;
        try {
            await api.delete(`/playlists/${id}/`);
            loadPlaylists();
        } catch (err) {
            console.error('Playlist silinemedi:', err);
        }
    }

    if (loading) return <div style={{ padding: '20px', color: 'white' }}>Yükleniyor...</div>;

    return (
        <div style={{ padding: '20px', paddingBottom: '100px', color: 'white' }}>
            <h1>Playlistlerim</h1>

            <form onSubmit={handleCreate} style={{ display: 'flex', marginBottom: '24px' }}>
                <input
                    type="text"
                    placeholder="Yeni playlist adı..."
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    style={{ flex: 1, padding: '10px', marginRight: '8px' }}
                />
                <button type="submit" style={{ padding: '10px 16px' }}>Oluştur</button>
            </form>

            {playlists.length === 0 && <p>Henüz bir playlist oluşturmadın.</p>}

            {playlists.map((playlist) => (
                <div
                    key={playlist.id}
                    style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '12px',
                        borderBottom: '1px solid #333',
                    }}
                >
                    <Link to={`/playlists/${playlist.id}`} style={{ color: 'white', textDecoration: 'none' }}>
                        <strong>{playlist.name}</strong>
                        <span style={{ color: '#aaa', marginLeft: '8px' }}>
                            ({playlist.song_count} şarkı)
                        </span>
                    </Link>
                    <button onClick={() => handleDelete(playlist.id)}>Sil</button>
                </div>
            ))}
        </div>
    );
}

export default Playlists;