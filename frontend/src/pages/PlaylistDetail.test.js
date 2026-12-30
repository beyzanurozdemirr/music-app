import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import api from '../services/api';
import PlaylistDetail from './PlaylistDetail';

jest.mock('../services/api', () => ({
    __esModule: true,
    default: { get: jest.fn(), post: jest.fn(), patch: jest.fn() },
}));
jest.mock('../context/PlayerContext', () => ({ usePlayer: () => ({ playSong: () => {} }) }));
jest.mock('../context/FavoritesContext', () => ({
    useFavorites: () => ({ isFavorite: () => false, toggleFavorite: () => {} }),
}));

const song = { id: 7, title: 'Şarkı', artist_name: 'Sanatçı', duration: 60 };

beforeEach(() => jest.spyOn(console, 'error').mockImplementation(() => {}));
afterEach(() => jest.restoreAllMocks());

function renderPage(playlistAnswer) {
    api.get.mockImplementation((url) => (
        url === '/songs/' ? Promise.resolve({ data: [song] }) : playlistAnswer()
    ));
    render(
        <MemoryRouter initialEntries={['/playlists/1']}>
            <Routes><Route path="/playlists/:id" element={<PlaylistDetail />} /></Routes>
        </MemoryRouter>
    );
}

test('sunucuya ulaşılamayınca playlist yokmuş gibi gösterilmez', async () => {
    renderPage(() => Promise.reject(new Error('Network Error')));
    expect(await screen.findByRole('alert')).toHaveTextContent('Sunucuya ulaşılamadı');
});

test('olmayan playlist için bulunamadı denir', async () => {
    renderPage(() => Promise.reject({ response: { status: 404, data: {} } }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Playlist bulunamadı.');
});

test('şarkı eklenemezse nedeni gösterilir ve playlist ekranda kalır', async () => {
    renderPage(() => Promise.resolve({ data: { id: 1, name: 'Listem', songs: [], song_count: 0 } }));
    api.post.mockRejectedValue({ response: { status: 404, data: { error: 'Şarkı bulunamadı.' } } });
    fireEvent.click(await screen.findByText('Ekle'));
    expect(await screen.findByRole('alert')).toHaveTextContent('Şarkı eklenemedi.');
    expect(screen.getByText('Listem')).toBeInTheDocument();
});

test('playlist yeniden adlandırılır, vazgeçilirse istek atılmaz', async () => {
    const prompt = jest.spyOn(window, 'prompt').mockReturnValue(null);
    api.patch.mockResolvedValue({ data: { id: 1, name: 'Yeni ad' } });
    renderPage(() => Promise.resolve({ data: { id: 1, name: 'Listem', songs: [song], song_count: 1 } }));
    fireEvent.click(await screen.findByText('Yeniden adlandır'));
    expect(api.patch).not.toHaveBeenCalled();

    prompt.mockReturnValue(' Yeni ad ');
    fireEvent.click(screen.getByText('Yeniden adlandır'));
    expect(await screen.findByText('Yeni ad')).toBeInTheDocument();
    expect(api.patch).toHaveBeenCalledWith('/playlists/1/', { name: 'Yeni ad' });
    expect(screen.getByText('Şarkı')).toBeInTheDocument();
});
