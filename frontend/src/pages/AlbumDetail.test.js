import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import api from '../services/api';
import AlbumCard from '../components/AlbumCard';
import AlbumDetail from './AlbumDetail';

const mockPlaySong = jest.fn();
jest.mock('../services/api', () => ({ __esModule: true, default: { get: jest.fn() } }));
jest.mock('../context/PlayerContext', () => ({ usePlayer: () => ({ playSong: mockPlaySong }) }));
jest.mock('../context/FavoritesContext', () => ({
    useFavorites: () => ({ isFavorite: () => false, toggleFavorite: () => {} }),
}));

const album = { id: 3, title: 'Albüm', artist_name: 'Sanatçı', release_date: '2024-05-01' };
const songs = [
    { id: 1, title: 'Birinci', artist_name: 'Sanatçı', duration: 60 },
    { id: 2, title: 'İkinci', artist_name: 'Sanatçı', duration: 60 },
];

function renderAt(path) {
    render(
        <MemoryRouter initialEntries={[path]}>
            <Routes>
                <Route path="/" element={<AlbumCard album={album} />} />
                <Route path="/albums/:id" element={<AlbumDetail />} />
            </Routes>
        </MemoryRouter>
    );
}

test('albüm kartına tıklayınca albümün şarkıları açılır ve sırayla çalınabilir', async () => {
    api.get.mockImplementation((url) => Promise.resolve({
        data: { '/albums/3/': album, '/songs/?album=3': songs }[url],
    }));
    renderAt('/');
    fireEvent.click(screen.getByText('Albüm'));
    fireEvent.click(await screen.findByText('Birinci'));
    expect(mockPlaySong).toHaveBeenCalledWith(songs[0], songs);
    expect(screen.getByText('Sanatçı • 2024 • 2 şarkı')).toBeInTheDocument();
});

test('olmayan albüm için bulunamadı denir', async () => {
    const log = jest.spyOn(console, 'error').mockImplementation(() => {});
    api.get.mockRejectedValue({ response: { status: 404, data: {} } });
    renderAt('/albums/99');
    expect(await screen.findByRole('alert')).toHaveTextContent('Albüm bulunamadı.');
    log.mockRestore();
});
