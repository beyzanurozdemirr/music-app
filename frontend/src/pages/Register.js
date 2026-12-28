import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getErrorMessages } from '../services/errors';

function Register() {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [password2, setPassword2] = useState('');
    const [errors, setErrors] = useState([]);
    const { register } = useAuth();
    const navigate = useNavigate();

    async function handleSubmit(e) {
        e.preventDefault();
        setErrors([]);
        try {
            await register(username, email, password, password2);
            navigate('/'); // Kayıt + otomatik giriş başarılıysa ana sayfaya git
        } catch (err) {
            setErrors(getErrorMessages(err, 'Kayıt başarısız. Bilgileri kontrol et.'));
        }
    }

    return (
        <div style={{ maxWidth: '400px', margin: '80px auto', padding: '20px' }}>
            <h2>Kayıt Ol</h2>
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
                        type="email"
                        placeholder="E-posta"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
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
                <div style={{ marginBottom: '12px' }}>
                    <input
                        type="password"
                        placeholder="Şifre (tekrar)"
                        value={password2}
                        onChange={(e) => setPassword2(e.target.value)}
                        style={{ width: '100%', padding: '8px' }}
                    />
                </div>
                {errors.map((message) => (
                    <p key={message} style={{ color: 'red' }}>{message}</p>
                ))}
                <button type="submit" style={{ width: '100%', padding: '10px' }}>
                    Kayıt Ol
                </button>
            </form>
            <p style={{ marginTop: '12px' }}>
                Zaten hesabın var mı? <Link to="/login">Giriş yap</Link>
            </p>
        </div>
    );
}

export default Register;