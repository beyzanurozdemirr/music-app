import { fireEvent, render, screen } from '@testing-library/react';
import api from '../services/api';
import Home from './Home';

jest.mock('../services/api', () => ({ __esModule: true, default: { get: jest.fn() } }));
jest.mock('../context/AuthContext', () => ({ useAuth: () => ({ user: { username: 'ayse' } }) }));
jest.mock('../context/PlayerContext', () => ({ usePlayer: () => ({ playSong: () => {} }) }));
jest.mock('../context/FavoritesContext', () => ({
    useFavorites: () => ({ isFavorite: () => false, toggleFavorite: () => {} }),
}));

test('veriler yüklenemezse hata gösterilir ve tekrar denenebilir', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    api.get.mockRejectedValue(new Error('Network Error'));
    render(<Home />);
    expect(await screen.findByRole('alert')).toHaveTextContent('Sunucuya ulaşılamadı');
    expect(screen.queryByText('Henüz şarkı eklenmemiş.')).not.toBeInTheDocument();

    api.get.mockImplementation((url) => Promise.resolve({
        data: url === '/songs/' ? [{ id: 1, title: 'Birinci', artist_name: 'Sanatçı' }] : [],
    }));
    fireEvent.click(screen.getByText('Tekrar dene'));
    expect(await screen.findByText('Birinci')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});
