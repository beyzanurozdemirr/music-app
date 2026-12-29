import { Link } from 'react-router-dom';

function NotFound() {
    return (
        <div style={{ maxWidth: '400px', margin: '80px auto', padding: '20px', textAlign: 'center' }}>
            <h1>Sayfa bulunamadı</h1>
            <p>Aradığın sayfa taşınmış ya da hiç var olmamış olabilir.</p>
            <Link to="/">Ana sayfaya dön</Link>
        </div>
    );
}

export default NotFound;
