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
