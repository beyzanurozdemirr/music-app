import { usePlayer } from '../context/PlayerContext';

function Player() {
    const {
        currentSong, isPlaying, progress, duration, volume, error, hasNext, hasPrevious,
        togglePlay, playNext, playPrevious, seek, setVolume,
    } = usePlayer();

    // Şarkı seçilmemişse player'ı hiç gösterme
    if (!currentSong) return null;

    // Yerleşim index.css'te, çünkü mobilde değişiyor
    return (
        <div className="player">
            {/* Kapak ve şarkı bilgisi */}
            <div className="player-song">
                <div className="player-cover">
                    {currentSong.album_cover ? <img src={currentSong.album_cover} alt="" /> : '♪'}
                </div>
                <div style={{ minWidth: 0 }}>
                    <div className="one-line" style={{ fontWeight: 'bold', fontSize: '14px' }}>{currentSong.title}</div>
                    {error ? (
                        <div role="alert" style={{ fontSize: '12px', color: '#ff6b6b' }}>{error}</div>
                    ) : (
                        <div className="one-line" style={{ fontSize: '12px', color: '#aaa' }}>{currentSong.artist_name}</div>
                    )}
                </div>
            </div>

            {/* Önceki, oynat/duraklat, sonraki */}
            <div className="player-buttons">
                <button onClick={playPrevious} disabled={!hasPrevious} aria-label="Önceki şarkı">⏮</button>
                <button onClick={togglePlay}>
                    {isPlaying ? '⏸ Duraklat' : '▶ Oynat'}
                </button>
                <button onClick={playNext} disabled={!hasNext} aria-label="Sonraki şarkı">⏭</button>
            </div>

            {/* İlerleme çubuğu */}
            <div className="player-progress">
                <span>{formatTime(progress)}</span>
                <input
                    type="range"
                    min={0}
                    max={duration || 0}
                    value={progress}
                    aria-label="Şarkıda konum"
                    onChange={(e) => seek(Number(e.target.value))}
                />
                <span>{formatTime(duration)}</span>
            </div>

            {/* Ses seviyesi; mobilde telefonun ses tuşları kullanıldığı için gizleniyor */}
            <div className="player-volume">
                <span style={{ marginRight: '8px', fontSize: '13px' }}>🔊</span>
                <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={volume}
                    aria-label="Ses seviyesi"
                    onChange={(e) => setVolume(Number(e.target.value))}
                    style={{ width: '100px' }}
                />
            </div>
        </div>
    );
}

function formatTime(seconds) {
    if (!seconds || isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export default Player;
