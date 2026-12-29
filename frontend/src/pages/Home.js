import { useEffect, useState } from 'react';
import api from '../services/api';
import { usePlayer } from '../context/PlayerContext';
import { useAuth } from '../context/AuthContext';
import { getErrorMessages } from '../services/errors';
import SongCard from '../components/SongCard';
import AlbumCard from '../components/AlbumCard';
import ArtistCard from '../components/ArtistCard';

function Home() {
    const [songs, setSongs] = useState([]);
    const [albums, setAlbums] = useState([]);
    const [artists, setArtists] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [attempt, setAttempt] = useState(0); // Artınca veriler yeniden çekilir

    const { playSong } = usePlayer();
    const { user, logout } = useAuth();

    // Sayfa ilk açıldığında ve "Tekrar dene"ye basılınca verileri çek
    useEffect(() => {
        async function fetchData() {
            setLoading(true);
            setError('');
            try {
                const [songsRes, albumsRes, artistsRes] = await Promise.all([
                    api.get('/songs/'),
                    api.get('/albums/'),
                    api.get('/artists/'),
                ]);
                setSongs(songsRes.data);
                setAlbums(albumsRes.data);
                setArtists(artistsRes.data);
            } catch (err) {
                console.error('Veri çekerken hata oluştu:', err);
                setError(getErrorMessages(err, 'Şarkılar yüklenemedi.')[0]);
            } finally {
                setLoading(false);
            }
        }
        fetchData();
    }, [attempt]);

    if (loading) {
        return <div style={{ padding: '20px', color: 'white' }}>Yükleniyor...</div>;
    }

    // Hata varken listeler boş göründüğü için "şarkı eklenmemiş" demek yanıltıcı olur
    if (error) {
        return (
            <div style={{ padding: '20px', color: 'white' }}>
                <p role="alert">{error}</p>
                <button onClick={() => setAttempt(attempt + 1)}>Tekrar dene</button>
            </div>
        );
    }

    return (
        <div style={{ padding: '20px', paddingBottom: '100px', color: 'white' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h1>Ana Sayfa</h1>
                <div>
                    <span style={{ marginRight: '12px' }}>Merhaba, {user?.username}</span>
                    <button onClick={logout}>Çıkış Yap</button>
                </div>
            </div>

            <h2 style={{ marginTop: '30px' }}>Sanatçılar</h2>
            <div style={{ whiteSpace: 'nowrap', overflowX: 'auto', paddingBottom: '10px' }}>
                {artists.length === 0 && <p>Henüz sanatçı eklenmemiş.</p>}
                {artists.map((artist) => (
                    <ArtistCard key={artist.id} artist={artist} />
                ))}
            </div>

            <h2 style={{ marginTop: '30px' }}>Albümler</h2>
            <div style={{ whiteSpace: 'nowrap', overflowX: 'auto', paddingBottom: '10px' }}>
                {albums.length === 0 && <p>Henüz albüm eklenmemiş.</p>}
                {albums.map((album) => (
                    <AlbumCard key={album.id} album={album} />
                ))}
            </div>

            <h2 style={{ marginTop: '30px' }}>Şarkılar</h2>
            <div>
                {songs.length === 0 && <p>Henüz şarkı eklenmemiş.</p>}
                {songs.map((song) => (
                    <SongCard key={song.id} song={song} onPlay={(selected) => playSong(selected, songs)} />
                ))}
            </div>
        </div>
    );
}

export default Home;