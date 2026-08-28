import { createContext, useContext, useRef, useState } from 'react';

const PlayerContext = createContext();

export function usePlayer() {
    return useContext(PlayerContext);
}

export function PlayerProvider({ children }) {
    const audioRef = useRef(new Audio());
    const [currentSong, setCurrentSong] = useState(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [progress, setProgress] = useState(0);   // saniye cinsinden, şu an nerede
    const [duration, setDuration] = useState(0);    // saniye cinsinden, toplam süre
    const [volume, setVolumeState] = useState(1);    // 0 ile 1 arası

    // Yeni bir şarkı çal
    function playSong(song) {
        const audio = audioRef.current;

        // Eğer zaten aynı şarkı çalıyorsa, sadece oynat/duraklat değiştir
        if (currentSong && currentSong.id === song.id) {
            togglePlay();
            return;
        }

        audio.src = song.audio_file;
        audio.play();
        setCurrentSong(song);
        setIsPlaying(true);

        // Şarkı süresi öğrenildiğinde
        audio.onloadedmetadata = () => {
            setDuration(audio.duration);
        };

        // Çalma sırasında ilerleme çubuğunu güncelle
        audio.ontimeupdate = () => {
            setProgress(audio.currentTime);
        };

        // Şarkı bitince
        audio.onended = () => {
            setIsPlaying(false);
            setProgress(0);
        };
    }

    // Oynat / duraklat
    function togglePlay() {
        const audio = audioRef.current;
        if (isPlaying) {
            audio.pause();
            setIsPlaying(false);
        } else {
            audio.play();
            setIsPlaying(true);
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
        const audio = audioRef.current;
        audio.volume = value;
        setVolumeState(value);
    }

    const value = {
        currentSong,
        isPlaying,
        progress,
        duration,
        volume,
        playSong,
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