import { act, fireEvent, render, screen } from '@testing-library/react';
import Player from '../components/Player';
import { AuthProvider, useAuth } from './AuthContext';
import { PlayerProvider, usePlayer } from './PlayerContext';

const songs = ['Birinci', 'İkinci', 'Üçüncü'].map((title, i) => ({
    id: i + 1, title, artist_name: 'Sanatçı', audio_file: `http://localhost/${i + 1}.mp3`,
}));

let audio;

beforeEach(() => {
    localStorage.setItem('access_token', 'token');
    // jsdom ses çalamadığı için sahte bir Audio nesnesi kullanıyoruz
    audio = { play: jest.fn(() => Promise.resolve()), pause: jest.fn() };
    jest.spyOn(window, 'Audio').mockImplementation(() => audio);
});

afterEach(() => {
    localStorage.clear();
    jest.restoreAllMocks();
});

function LogoutButton() {
    const { logout } = useAuth();
    return <button onClick={logout}>Çıkış Yap</button>;
}

function SongList({ list }) {
    const { playSong } = usePlayer();
    return songs.map((song) => (
        <button key={song.id} onClick={() => playSong(song, list)}>Çal {song.id}</button>
    ));
}

function renderPlayer(list) {
    render(
        <AuthProvider>
            <PlayerProvider>
                <SongList list={list} />
                <LogoutButton />
                <Player />
            </PlayerProvider>
        </AuthProvider>
    );
}

const next = () => screen.getByLabelText('Sonraki şarkı');
const previous = () => screen.getByLabelText('Önceki şarkı');

test('sonraki ve önceki düğmeleri listede gezinir', () => {
    renderPlayer(songs);
    fireEvent.click(screen.getByText('Çal 1'));
    expect(previous()).toBeDisabled();

    fireEvent.click(next());
    expect(screen.getByText('İkinci')).toBeInTheDocument();
    expect(audio.src).toBe(songs[1].audio_file);

    fireEvent.click(next());
    expect(screen.getByText('Üçüncü')).toBeInTheDocument();
    expect(next()).toBeDisabled();

    fireEvent.click(previous());
    expect(screen.getByText('İkinci')).toBeInTheDocument();
});

test('şarkı bitince sıradakine geçer, liste bitince durur', () => {
    renderPlayer(songs);
    fireEvent.click(screen.getByText('Çal 2'));

    act(() => audio.onended());
    expect(screen.getByText('Üçüncü')).toBeInTheDocument();
    expect(screen.getByText('⏸ Duraklat')).toBeInTheDocument();

    act(() => audio.onended());
    expect(screen.getByText('Üçüncü')).toBeInTheDocument();
    expect(screen.getByText('▶ Oynat')).toBeInTheDocument();
    expect(audio.play).toHaveBeenCalledTimes(2);
});

test('liste verilmezse yalnızca seçilen şarkı çalınır', () => {
    renderPlayer(undefined);
    fireEvent.click(screen.getByText('Çal 1'));
    expect(next()).toBeDisabled();
    expect(previous()).toBeDisabled();
});

test('şarkı çalınamazsa düğme tekrar Oynat olur', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    audio.play.mockImplementation(() => Promise.reject(new Error('dosya yok')));
    renderPlayer(songs);
    fireEvent.click(screen.getByText('Çal 1'));
    expect(await screen.findByText('▶ Oynat')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('Bu şarkı çalınamadı.');

    // Başka şarkıya geçince uyarı kalkar
    audio.play.mockImplementation(() => Promise.resolve());
    fireEvent.click(next());
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

test('çalarken bağlantı kesilirse uyarı çıkar, Oynat şarkıyı yeniden yükler', () => {
    audio.load = jest.fn();
    renderPlayer(songs);
    fireEvent.click(screen.getByText('Çal 1'));

    audio.error = { code: 2 };
    act(() => audio.onerror());
    expect(screen.getByRole('alert')).toHaveTextContent('Bu şarkı çalınamadı.');

    fireEvent.click(screen.getByText('▶ Oynat'));
    expect(audio.load).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

test('müzik dışarıdan durdurulup başlatılınca düğme güncellenir', () => {
    renderPlayer(songs);
    fireEvent.click(screen.getByText('Çal 1'));

    act(() => audio.onpause());
    fireEvent.click(screen.getByText('▶ Oynat'));
    expect(audio.play).toHaveBeenCalledTimes(2);

    act(() => audio.onpause());
    act(() => audio.onplay());
    expect(screen.getByText('⏸ Duraklat')).toBeInTheDocument();
});

test('çıkış yapınca müzik durur ve player kapanır', () => {
    renderPlayer(songs);
    fireEvent.click(screen.getByText('Çal 1'));
    expect(audio.pause).not.toHaveBeenCalled();

    fireEvent.click(screen.getByText('Çıkış Yap'));
    expect(audio.pause).toHaveBeenCalledTimes(1);
    expect(screen.queryByText('Birinci')).not.toBeInTheDocument();
});

test('ses seviyesi hatırlanır', () => {
    localStorage.setItem('volume', '0.3');
    renderPlayer(songs);
    fireEvent.click(screen.getByText('Çal 1'));
    expect(audio.volume).toBe(0.3);

    fireEvent.change(screen.getByLabelText('Ses seviyesi'), { target: { value: '0.5' } });
    expect(audio.volume).toBe(0.5);
    expect(localStorage.getItem('volume')).toBe('0.5');
});

test('kayıtlı ses seviyesi bozuksa tam ses kullanılır', () => {
    localStorage.setItem('volume', 'bozuk');
    renderPlayer(songs);
    expect(audio.volume).toBe(1);
});
