import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import api from '../services/api';
import { AuthProvider } from '../context/AuthContext';
import Login from './Login';
import Register from './Register';

jest.mock('../services/api', () => ({ __esModule: true, default: { post: jest.fn() } }));

function submit(page, buttonName, error) {
    api.post.mockRejectedValue(error);
    render(<AuthProvider><MemoryRouter>{page}</MemoryRouter></AuthProvider>);
    fireEvent.click(screen.getByRole('button', { name: buttonName }));
}

test('kayıt sayfası hatalı alanları nedenleriyle gösterir', async () => {
    submit(<Register />, 'Kayıt Ol', {
        response: {
            status: 400,
            data: { username: ['Bu ad alınmış.'], password: ['Çok kısa.', 'Çok yaygın.'] },
        },
    });
    expect(await screen.findByText('Kullanıcı adı: Bu ad alınmış.')).toBeInTheDocument();
    expect(screen.getByText('Şifre: Çok kısa.')).toBeInTheDocument();
    expect(screen.getByText('Şifre: Çok yaygın.')).toBeInTheDocument();
});

test('yanlış şifrede giriş sayfası bunu söyler', async () => {
    submit(<Login />, 'Giriş Yap', { response: { status: 401, data: { detail: 'No active account' } } });
    expect(await screen.findByText('Kullanıcı adı veya şifre hatalı.')).toBeInTheDocument();
});

test('sunucu kapalıyken şifre hatalı denmez', async () => {
    submit(<Login />, 'Giriş Yap', new Error('Network Error'));
    expect(await screen.findByText(/Sunucuya ulaşılamadı/)).toBeInTheDocument();
    expect(screen.queryByText('Kullanıcı adı veya şifre hatalı.')).not.toBeInTheDocument();
});

test('sunucu hatasında genel hata mesajı gösterilir', async () => {
    submit(<Login />, 'Giriş Yap', { response: { status: 500, data: '<html></html>' } });
    expect(await screen.findByText(/Sunucuda bir hata oluştu/)).toBeInTheDocument();
});
