import { act, fireEvent, render, screen } from '@testing-library/react';
import api from '../services/api';
import Search from './Search';

jest.mock('../services/api', () => ({ __esModule: true, default: { get: jest.fn() } }));
jest.mock('../context/PlayerContext', () => ({ usePlayer: () => ({ playSong: () => {} }) }));
jest.mock('../context/FavoritesContext', () => ({
    useFavorites: () => ({ isFavorite: () => false, toggleFavorite: () => {} }),
}));

let answers; // Her aramanın cevabını istediğimiz sırada verebilmek için

beforeEach(() => {
    jest.useFakeTimers();
    answers = {};
    api.get.mockImplementation((url) => new Promise((resolve) => {
        answers[url] = (title) => resolve({ data: [{ id: 1, title, artist_name: 'Sanatçı' }] });
    }));
});

afterEach(() => jest.useRealTimers());

function type(value) {
    fireEvent.change(screen.getByRole('textbox'), { target: { value } });
    act(() => jest.advanceTimersByTime(400));
}

test('geç gelen eski cevap yeni sonuçların üzerine yazmaz', async () => {
    render(<Search />);
    type('a');
    type('ab');

    await act(async () => answers['/songs/?search=ab']('Yeni sonuç'));
    await act(async () => answers['/songs/?search=a']('Eski sonuç'));

    expect(screen.getByText('Yeni sonuç')).toBeInTheDocument();
    expect(screen.queryByText('Eski sonuç')).not.toBeInTheDocument();
});

test('arama kutusu temizlenince bekleyen cevap gösterilmez', async () => {
    render(<Search />);
    type('a');
    type('');
    await act(async () => answers['/songs/?search=a']('Eski sonuç'));
    expect(screen.queryByText('Eski sonuç')).not.toBeInTheDocument();
});
