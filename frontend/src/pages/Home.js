import { useAuth } from '../context/AuthContext';

function Home() {
    const { user, logout } = useAuth();

    return (
        <div style={{ padding: '20px' }}>
            <h1>Ana Sayfa</h1>
            <p>Hoş geldin, <strong>{user?.username}</strong>!</p>
            <button onClick={logout}>Çıkış Yap</button>
        </div>
    );
}

export default Home;