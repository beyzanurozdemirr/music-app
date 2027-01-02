import { render, screen } from '@testing-library/react';
import App from './App';

test('giriş yapmamış kullanıcı giriş sayfasına yönlendirilir', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Giriş Yap' })).toBeInTheDocument();
    expect(window.location.pathname).toBe('/login');
});

test('bilinmeyen adreste boş sayfa yerine bulunamadı mesajı görünür', () => {
    window.history.pushState({}, '', '/boyle-bir-sayfa-yok');
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Sayfa bulunamadı' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Ana sayfaya dön' })).toHaveAttribute('href', '/');
});

test('giriş yapmış kullanıcı giriş ve kayıt sayfalarından ana sayfaya yönlendirilir', () => {
    // jsdom ses çalamadığı için pause() tanımlı değil
    const pause = jest.spyOn(window.HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
    localStorage.setItem('access_token', 'token');
    for (const path of ['/login', '/register']) {
        window.history.pushState({}, '', path);
        const { unmount } = render(<App />);
        expect(window.location.pathname).toBe('/');
        unmount();
    }
    localStorage.clear();
    pause.mockRestore();
});
