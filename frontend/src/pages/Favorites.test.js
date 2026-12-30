import { fireEvent, render, screen } from '@testing-library/react';
import api from '../services/api';
import { AuthProvider } from '../context/AuthContext';
import { FavoritesProvider } from '../context/FavoritesContext';
import Favorites from './Favorites';

jest.mock('../services/api', () => ({ __esModule: true, default: { get: jest.fn() } }));
jest.mock('../context/PlayerContext', () => ({ usePlayer: () => ({ playSong: () => {} }) }));

beforeEach(() => localStorage.setItem('access_token', 'token'));
afterEach(() => {
    localStorage.clear();
    jest.restoreAllMocks();
});

test('favoriler yüklenemezse "favorin yok" denmez ve tekrar denenebilir', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    api.get.mockRejectedValue(new Error('Network Error'));
    render(<AuthProvider><FavoritesProvider><Favorites /></FavoritesProvider></AuthProvider>);
    expect(await screen.findByRole('alert')).toHaveTextContent('Sunucuya ulaşılamadı');
    expect(screen.queryByText(/Henüz favori şarkın yok/)).not.toBeInTheDocument();

    api.get.mockResolvedValue({
        data: [{ id: 1, song: { id: 1, title: 'Birinci', artist_name: 'Sanatçı', duration: 60 } }],
    });
    fireEvent.click(screen.getByText('Tekrar dene'));
    expect(await screen.findByText('Birinci')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});
