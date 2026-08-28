import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Navbar() {
    const [menuOpen, setMenuOpen] = useState(false);
    const { user, logout } = useAuth();

    return (
        <nav
            style={{
                backgroundColor: '#181818',
                color: 'white',
                padding: '12px 20px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
            }}
        >
            <div style={{ fontWeight: 'bold', fontSize: '18px' }}>🎶 aurary </div>

            {/* Mobilde görünecek hamburger buton */}
            <button
                className="navbar-toggle"
                onClick={() => setMenuOpen(!menuOpen)}
                style={{
                    display: 'none',
                    background: 'none',
                    border: 'none',
                    color: 'white',
                    fontSize: '22px',
                    cursor: 'pointer',
                }}
            >
                ☰
            </button>

            {/* Linkler: mobilde menuOpen durumuna göre açılıp kapanacak */}
            <div className={`navbar-links ${menuOpen ? 'open' : ''}`}>
                <Link to="/" onClick={() => setMenuOpen(false)}>Ana Sayfa</Link>
                <Link to="/search" onClick={() => setMenuOpen(false)}>Arama</Link>
                <Link to="/playlists" onClick={() => setMenuOpen(false)}>Playlistlerim</Link>
                <Link to="/favorites" onClick={() => setMenuOpen(false)}>Favoriler</Link>
                <span style={{ marginLeft: '12px', color: '#aaa' }}>{user?.username}</span>
                <button onClick={logout} style={{ marginLeft: '8px' }}>Çıkış Yap</button>
            </div>
        </nav>
    );
}

export default Navbar;