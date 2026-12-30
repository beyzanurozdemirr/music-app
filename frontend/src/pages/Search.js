import { useEffect, useState } from 'react';
import api from '../services/api';
import { usePlayer } from '../context/PlayerContext';
import { describeError } from '../services/errors';
import SongCard from '../components/SongCard';

function Search() {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const [searched, setSearched] = useState(false);
    const [error, setError] = useState('');
    const { playSong } = usePlayer();

    // Kullanıcı yazmayı bıraktıktan 400 milisaniye sonra arama yap (debounce)
    useEffect(() => {
        setError('');
        if (query.trim() === '') {
            setResults([]);
            setSearched(false);
            return;
        }

        let ignore = false; // Arama metni değiştiyse eski isteğin cevabını yok say
        const timer = setTimeout(() => {
            api.get(`/songs/?search=${encodeURIComponent(query)}`)
                .then((res) => {
                    if (ignore) return;
                    setResults(res.data);
                    setSearched(true);
                })
                .catch((err) => {
                    if (ignore) return;
                    // Önceki aramanın sonuçları bu aramaya aitmiş gibi kalmasın
                    setResults([]);
                    setSearched(false);
                    setError(describeError(err, 'Arama yapılamadı.'));
                });
        }, 400);

        // Kullanıcı yazmaya devam ederse, önceki aramayı iptal et
        return () => {
            ignore = true;
            clearTimeout(timer);
        };
    }, [query]);

    return (
        <div style={{ padding: '20px', paddingBottom: '100px', color: 'white' }}>
            <h1>Arama</h1>
            <input
                type="text"
                placeholder="Şarkı, sanatçı veya albüm ara..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                style={{ width: '100%', padding: '10px', fontSize: '16px', marginBottom: '20px' }}
            />

            {error && <p role="alert" style={{ color: 'red' }}>{error}</p>}

            {searched && results.length === 0 && <p>Sonuç bulunamadı.</p>}

            {results.map((song) => (
                <SongCard key={song.id} song={song} onPlay={(selected) => playSong(selected, results)} />
            ))}
        </div>
    );
}

export default Search;