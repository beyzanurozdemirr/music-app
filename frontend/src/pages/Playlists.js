import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { getErrorMessages } from '../services/errors';

// Ayrıntıyı konsola yazar, kullanıcıya gösterilecek mesajı döndürür
function describeError(err, fallback) {
    console.error(fallback, err);
    return getErrorMessages(err, fallback)[0];
}

function Playlists() {
    const [playlists, setPlaylists] = useState([]);
    const [newName, setNewName] = useState('');
    const [loading, setLoading] = useState(true);
    const [loaded, setLoaded] = useState(false); // Liste en az bir kez alınabildi mi
    const [error, setError] = useState('');

    function loadPlaylists() {
        api.get('/playlists/')
            .then((res) => {
                setPlaylists(res.data);
                setLoaded(true);
            })
            .catch((err) => setError(describeError(err, 'Playlistler yüklenemedi.')))
            .finally(() => setLoading(false));
    }

    useEffect(() => {
        loadPlaylists();
    }, []);

    async function handleCreate(e) {
        e.preventDefault();
        if (newName.trim() === '') return;
        setError('');
        try {
            await api.post('/playlists/', { name: newName });
            setNewName('');
            loadPlaylists(); // Listeyi tazele
        } catch (err) {
            setError(describeError(err, 'Playlist oluşturulamadı.'));
        }
    }

    async function handleDelete(id) {
        if (!window.confirm('Bu playlist\'i silmek istediğine emin misin?')) return;
        setError('');
        try {
            await api.delete(`/playlists/${id}/`);
            loadPlaylists();
        } catch (err) {
            setError(describeError(err, 'Playlist silinemedi.'));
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

            {error && <p role="alert" style={{ color: 'red' }}>{error}</p>}

            {loaded && playlists.length === 0 && <p>Henüz bir playlist oluşturmadın.</p>}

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