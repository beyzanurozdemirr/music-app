import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { useAuth } from './AuthContext';

const PlayerContext = createContext();

export function usePlayer() {
    return useContext(PlayerContext);
}

// Son seçilen ses seviyesini okur; kayıt yoksa veya bozuksa tam ses kullanılır
function readSavedVolume() {
    const saved = parseFloat(localStorage.getItem('volume'));
    return saved >= 0 && saved <= 1 ? saved : 1;
}

export function PlayerProvider({ children }) {
    const { user } = useAuth();
    const audioRef = useRef(new Audio());
    const [currentSong, setCurrentSong] = useState(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [progress, setProgress] = useState(0);   // saniye cinsinden, şu an nerede
    const [duration, setDuration] = useState(0);    // saniye cinsinden, toplam süre
    const [volume, setVolumeState] = useState(readSavedVolume); // 0 ile 1 arası
    const [error, setError] = useState('');          // şarkı çalınamadıysa kullanıcıya gösterilecek mesaj
    const [queue, setQueue] = useState([]);          // şu an çalınan listedeki şarkılar

    const currentIndex = queue.findIndex((song) => song.id === currentSong?.id);
    const previousSong = queue[currentIndex - 1];
    const nextSong = queue[currentIndex + 1];

    // Kullanıcı çıkış yapınca müziği durdur ve player'ı kapat
    useEffect(() => {
        if (!user) return;
        const audio = audioRef.current;
        return () => {
            audio.pause();
            setCurrentSong(null);
            setQueue([]);
            setIsPlaying(false);
        };
    }, [user]);

    // Ses seviyesini açılışta ve her değişiklikte tarayıcıya uygula
    useEffect(() => {
        audioRef.current.volume = volume;
    }, [volume]);

    // Müzik uygulama dışından da durabilir (medya tuşları, kulaklığın çıkması);
    // düğmenin gerçek durumu göstermesi için tarayıcıyı dinliyoruz
    useEffect(() => {
        const audio = audioRef.current;
        audio.onplay = () => setIsPlaying(true);
        audio.onpause = () => setIsPlaying(false);
        // Çalarken bağlantı kesilirse play() hata vermez, bunu tarayıcı haber verir
        audio.onerror = () => {
            setIsPlaying(false);
            setError('Bu şarkı çalınamadı.');
        };
    }, []);

    // Şarkı bitince sıradakine geç, sırada şarkı yoksa dur.
    // Her render'da yenileniyor ki güncel sırayı kullansın.
    useEffect(() => {
        audioRef.current.onended = () => {
            if (nextSong) {
                startSong(nextSong);
            } else {
                setIsPlaying(false);
                setProgress(0);
            }
        };
    });

    // Yeni bir şarkı çal. songList verilirse sonraki/önceki düğmeleri bu listede gezinir
    function playSong(song, songList = [song]) {
        setQueue(songList);

        // Eğer zaten aynı şarkı çalıyorsa, sadece oynat/duraklat değiştir
        if (currentSong && currentSong.id === song.id) {
            togglePlay();
            return;
        }

        startSong(song);
    }

    function startSong(song) {
        const audio = audioRef.current;
        audio.src = song.audio_file;
        startAudio();
        setCurrentSong(song);
        setProgress(0);
        setDuration(0);

        // Şarkı süresi öğrenildiğinde
        audio.onloadedmetadata = () => {
            setDuration(audio.duration);
        };

        // Çalma sırasında ilerleme çubuğunu güncelle
        audio.ontimeupdate = () => {
            setProgress(audio.currentTime);
        };
    }

    function startAudio() {
        const audio = audioRef.current;
        setError('');
        setIsPlaying(true);
        // Hata almış dosya baştan yüklenmezse "Oynat" bir daha hiç çalışmaz
        if (audio.error) audio.load();
        audio.play().catch((err) => {
            // Yüklenirken başka şarkıya geçilirse tarayıcı AbortError verir, bu bir hata değil
            if (err.name === 'AbortError') return;
            console.error('Şarkı çalınamadı:', err);
            setIsPlaying(false);
            setError('Bu şarkı çalınamadı.');
        });
    }

    function playNext() {
        if (nextSong) startSong(nextSong);
    }

    function playPrevious() {
        if (previousSong) startSong(previousSong);
    }

    // Oynat / duraklat
    function togglePlay() {
        const audio = audioRef.current;
        if (isPlaying) {
            audio.pause();
            setIsPlaying(false);
        } else {
            startAudio();
        }
    }

    // İlerleme çubuğunda belirli bir saniyeye atla
    function seek(time) {
        const audio = audioRef.current;
        audio.currentTime = time;
        setProgress(time);
    }

    // Ses seviyesini ayarla (0 ile 1 arası)
    function setVolume(value) {
        localStorage.setItem('volume', value); // Sayfa yenilenince de hatırlansın
        setVolumeState(value);
    }

    const value = {
        currentSong,
        isPlaying,
        progress,
        duration,
        volume,
        error,
        hasNext: Boolean(nextSong),
        hasPrevious: Boolean(previousSong),
        playSong,
        playNext,
        playPrevious,
        togglePlay,
        seek,
        setVolume,
    };

    return (
        <PlayerContext.Provider value={value}>
            {children}
        </PlayerContext.Provider>
    );
}