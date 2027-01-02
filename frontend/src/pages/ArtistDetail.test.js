import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import api from '../services/api';
import ArtistCard from '../components/ArtistCard';
import ArtistDetail from './ArtistDetail';

const songs = [
    { id: 1, title: 'Birinci', artist_name: 'Sanatçı', duration: 60 },
    { id: 2, title: 'İkinci', artist_name: 'Sanatçı', duration: 60 },
];
const mockPlaySong = jest.fn();
jest.mock('../services/api', () => ({ __esModule: true, default: { get: jest.fn() } }));
jest.mock('../context/PlayerContext', () => ({
    usePlayer: () => ({ playSong: mockPlaySong, currentSong: { id: 2 } }),
}));
jest.mock('../context/FavoritesContext', () => ({
    useFavorites: () => ({ isFavorite: () => false, toggleFavorite: () => {} }),
}));

const artist = { id: 5, name: 'Sanatçı', bio: 'Kısa bilgi', image: null };
const album = { id: 3, title: 'Albüm', artist_name: 'Sanatçı' };

function renderAt(path) {
    render(
        <MemoryRouter initialEntries={[path]}>
            <Routes>
                <Route path="/" element={<ArtistCard artist={artist} />} />
                <Route path="/artists/:id" element={<ArtistDetail />} />
            </Routes>
        </MemoryRouter>
    );
}

test('sanatçı kartına tıklayınca albümleri ve şarkıları açılır', async () => {
    api.get.mockImplementation((url) => Promise.resolve({
        data: { '/artists/5/': artist, '/albums/?artist=5': [album], '/songs/?artist=5': songs }[url],
    }));
    renderAt('/');
    fireEvent.click(screen.getByText('Sanatçı'));
    expect(await screen.findByText('Kısa bilgi')).toBeInTheDocument();
    expect(screen.getByText('Albüm').closest('a')).toHaveAttribute('href', '/albums/3');

    // Şarkı adı düğme olduğu için klavyeyle de çalınabilir; tek tıklama tek kez çalar
    fireEvent.click(screen.getByRole('button', { name: 'Birinci' }));
    expect(mockPlaySong).toHaveBeenCalledTimes(1);
    expect(mockPlaySong).toHaveBeenCalledWith(songs[0], songs);

    // Player'daki şarkı listede işaretli
    expect(screen.getByRole('button', { name: 'İkinci' })).toHaveAttribute('aria-current', 'true');
    expect(screen.getByRole('button', { name: 'Birinci' })).not.toHaveAttribute('aria-current');
});

test('olmayan sanatçı için bulunamadı denir', async () => {
    const log = jest.spyOn(console, 'error').mockImplementation(() => {});
    api.get.mockRejectedValue({ response: { status: 404, data: {} } });
    renderAt('/artists/99');
    expect(await screen.findByRole('alert')).toHaveTextContent('Sanatçı bulunamadı.');
    log.mockRestore();
});
