import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import api from '../services/api';
import Playlists from './Playlists';

jest.mock('../services/api', () => ({
    __esModule: true,
    default: { get: jest.fn(), post: jest.fn(), delete: jest.fn() },
}));

const playlist = { id: 1, name: 'Listem', song_count: 0 };

beforeEach(() => jest.spyOn(console, 'error').mockImplementation(() => {}));
afterEach(() => jest.restoreAllMocks());

function renderPage() {
    render(<MemoryRouter><Playlists /></MemoryRouter>);
}

test('liste yüklenemezse "henüz oluşturmadın" denmez', async () => {
    api.get.mockRejectedValue(new Error('Network Error'));
    renderPage();
    expect(await screen.findByRole('alert')).toHaveTextContent('Sunucuya ulaşılamadı');
    expect(screen.queryByText('Henüz bir playlist oluşturmadın.')).not.toBeInTheDocument();
});

test('oluşturma hatası gösterilir, yazılan ad kaybolmaz ve başarılı denemede hata silinir', async () => {
    api.get.mockResolvedValue({ data: [] });
    api.post.mockRejectedValueOnce({ response: { status: 400, data: { name: ['Ad çok uzun.'] } } });
    renderPage();
    const input = await screen.findByPlaceholderText('Yeni playlist adı...');
    fireEvent.change(input, { target: { value: 'Listem' } });
    fireEvent.click(screen.getByText('Oluştur'));
    expect(await screen.findByRole('alert')).toHaveTextContent('Ad çok uzun.');
    expect(input).toHaveValue('Listem');

    api.post.mockResolvedValueOnce({ data: playlist });
    api.get.mockResolvedValue({ data: [playlist] });
    fireEvent.click(screen.getByText('Oluştur'));
    expect(await screen.findByText('Listem')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

test('silme hatası gösterilir ve playlist listede kalır', async () => {
    jest.spyOn(window, 'confirm').mockReturnValue(true);
    api.get.mockResolvedValue({ data: [playlist] });
    api.delete.mockRejectedValue({ response: { status: 500 } });
    renderPage();
    fireEvent.click(await screen.findByText('Sil'));
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Sunucuda bir hata oluştu'));
    expect(screen.getByText('Listem')).toBeInTheDocument();
});
