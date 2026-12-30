import { usePlayer } from '../context/PlayerContext';

function Player() {
    const {
        currentSong, isPlaying, progress, duration, volume, hasNext, hasPrevious,
        togglePlay, playNext, playPrevious, seek, setVolume,
    } = usePlayer();

    // Şarkı seçilmemişse player'ı hiç gösterme
    if (!currentSong) return null;

    return (
        <div
            style={{
                position: 'fixed',
                bottom: 0,
                left: 0,
                right: 0,
                height: '80px',
                backgroundColor: '#181818',
                borderTop: '1px solid #333',
                display: 'flex',
                alignItems: 'center',
                padding: '0 20px',
                color: 'white',
            }}
        >
            {/* Sol taraf: şarkı bilgisi */}
            <div style={{ width: '100%', maxWidth: '220px', marginBottom: '4px' }}>
                <div style={{ fontWeight: 'bold', fontSize: '14px' }}>{currentSong.title}</div>
                <div style={{ fontSize: '12px', color: '#aaa' }}>{currentSong.artist_name}</div>
            </div>

            {/* Orta: önceki, oynat/duraklat, sonraki + ilerleme çubuğu */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div style={{ display: 'flex', gap: '8px', marginBottom: '4px' }}>
                    <button onClick={playPrevious} disabled={!hasPrevious} aria-label="Önceki şarkı">⏮</button>
                    <button onClick={togglePlay}>
                        {isPlaying ? '⏸ Duraklat' : '▶ Oynat'}
                    </button>
                    <button onClick={playNext} disabled={!hasNext} aria-label="Sonraki şarkı">⏭</button>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', width: '100%', maxWidth: '500px' }}>
                    <span style={{ fontSize: '11px', width: '35px' }}>{formatTime(progress)}</span>
                    <input
                        type="range"
                        min={0}
                        max={duration || 0}
                        value={progress}
                        onChange={(e) => seek(Number(e.target.value))}
                        style={{ flex: 1, margin: '0 8px' }}
                    />
                    <span style={{ fontSize: '11px', width: '35px' }}>{formatTime(duration)}</span>
                </div>
            </div>

            {/* Sağ taraf: ses seviyesi */}
            <div style={{ width: '150px', display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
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