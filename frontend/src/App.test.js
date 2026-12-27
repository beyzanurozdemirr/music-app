import { render, screen } from '@testing-library/react';
import App from './App';

test('giriş yapmamış kullanıcı giriş sayfasına yönlendirilir', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Giriş Yap' })).toBeInTheDocument();
    expect(window.location.pathname).toBe('/login');
});
