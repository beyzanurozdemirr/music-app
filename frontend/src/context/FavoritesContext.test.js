import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import api from '../services/api';
import SongCard from '../components/SongCard';
import { AuthProvider } from './AuthContext';
import { FavoritesProvider } from './FavoritesContext';

jest.mock('../services/api', () => ({
    __esModule: true,
    default: { get: jest.fn(), post: jest.fn(), delete: jest.fn() },
}));

jest.mock('./PlayerContext', () => ({ usePlayer: () => ({ currentSong: null }) }));

const songs = [
    { id: 1, title: 'Birinci', artist_name: 'Sanatçı', duration: 60 },
    { id: 2, title: 'İkinci', artist_name: 'Sanatçı', duration: 60 },
];

function renderSongs(onPlay = () => {}) {
    render(
        <AuthProvider>
            <FavoritesProvider>
                {songs.map((song) => <SongCard key={song.id} song={song} onPlay={onPlay} />)}
            </FavoritesProvider>
        </AuthProvider>
    );
}

beforeEach(() => {
    localStorage.setItem('access_token', 'token');
    api.get.mockResolvedValue({ data: [{ id: 10, song: songs[0] }] });
});

afterEach(() => localStorage.clear());

test('favoriler kaç şarkı olursa olsun tek istekle yüklenir', async () => {
    renderSongs();
    expect(await screen.findAllByLabelText('Favorilerden çıkar')).toHaveLength(1);
    expect(screen.getAllByLabelText('Favorilere ekle')).toHaveLength(1);
    expect(api.get).toHaveBeenCalledTimes(1);
});

test('kalbe tıklamak şarkıyı çalmadan favoriye ekler ve çıkarır', async () => {
    const onPlay = jest.fn();
    api.post.mockResolvedValue({ data: { id: 11, song: songs[1] } });
    api.delete.mockResolvedValue({});
    renderSongs(onPlay);
    await screen.findByLabelText('Favorilerden çıkar');

    fireEvent.click(screen.getByLabelText('Favorilere ekle'));
    await waitFor(() => expect(screen.getAllByLabelText('Favorilerden çıkar')).toHaveLength(2));
    expect(api.post).toHaveBeenCalledWith('/favorites/', { song_id: 2 });

    fireEvent.click(screen.getAllByLabelText('Favorilerden çıkar')[0]);
    await screen.findByLabelText('Favorilere ekle');
    expect(api.delete).toHaveBeenCalledWith('/favorites/10/');
    expect(onPlay).not.toHaveBeenCalled();
});

test('işlem başarısız olursa liste sunucudan tazelenir', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    api.post.mockRejectedValue(new Error('400'));
    renderSongs();
    await screen.findByLabelText('Favorilerden çıkar');

    api.get.mockResolvedValue({ data: songs.map((song) => ({ id: song.id + 9, song })) });
    fireEvent.click(screen.getByLabelText('Favorilere ekle'));
    await waitFor(() => expect(screen.getAllByLabelText('Favorilerden çıkar')).toHaveLength(2));
    // Şarkı başka yerde zaten eklenmişse istenen olmuş demektir, uyarı çıkmaz
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

test('favoriye eklenemezse kullanıcıya nedeni söylenir', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    api.post.mockRejectedValue(new Error('Network Error'));
    renderSongs();
    await screen.findByLabelText('Favorilerden çıkar');

    fireEvent.click(screen.getByLabelText('Favorilere ekle'));
    expect(await screen.findByRole('alert')).toHaveTextContent('Sunucuya ulaşılamadı');
    expect(screen.getAllByLabelText('Favorilerden çıkar')).toHaveLength(1);
});
