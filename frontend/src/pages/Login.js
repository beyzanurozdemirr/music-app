import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Login() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();

    async function handleSubmit(e) {
        e.preventDefault(); // Sayfanın yenilenmesini engelliyoruz
        setError('');
        try {
            await login(username, password);
            navigate('/'); // Giriş başarılıysa ana sayfaya yönlendir
        } catch (err) {
            setError('Kullanıcı adı veya şifre hatalı.');
        }
    }

    return (
        <div style={{ maxWidth: '400px', margin: '80px auto', padding: '20px' }}>
            <h2>Giriş Yap</h2>
            <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: '12px' }}>
                    <input
                        type="text"
                        placeholder="Kullanıcı adı"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        style={{ width: '100%', padding: '8px' }}
                    />
                </div>
                <div style={{ marginBottom: '12px' }}>
                    <input
                        type="password"
                        placeholder="Şifre"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        style={{ width: '100%', padding: '8px' }}
                    />
                </div>
                {error && <p style={{ color: 'red' }}>{error}</p>}
                <button type="submit" style={{ width: '100%', padding: '10px' }}>
                    Giriş Yap
                </button>
            </form>
            <p style={{ marginTop: '12px' }}>
                Hesabın yok mu? <Link to="/register">Kayıt ol</Link>
            </p>
        </div>
    );
}

export default Login;