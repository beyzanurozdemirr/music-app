import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function GuestRoute({ children }) {
    const { user } = useAuth();
    // Zaten giriş yapılmışsa giriş ve kayıt sayfaları yerine ana sayfayı aç
    return user ? <Navigate to="/" replace /> : children;
}

export default GuestRoute;
