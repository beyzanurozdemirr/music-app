import { Link } from 'react-router-dom';

function AlbumCard({ album }) {
    return (
        <Link
            to={`/albums/${album.id}`}
            style={{
                color: 'white',
                width: '160px',
                marginRight: '16px',
                display: 'inline-block',
                verticalAlign: 'top',
            }}
        >
            <div
                style={{
                    width: '160px',
                    height: '160px',
                    backgroundColor: '#333',
                    borderRadius: '6px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#888',
                    overflow: 'hidden',
                }}
            >
                {album.cover_image ? (
                    <img
                        src={album.cover_image}
                        alt={album.title}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                ) : (
                    'Kapak Yok'
                )}
            </div>
            <div className="two-lines" style={{ marginTop: '8px', fontWeight: 'bold', fontSize: '14px' }}>
                {album.title}
            </div>
            <div className="two-lines" style={{ fontSize: '12px', color: '#aaa' }}>{album.artist_name}</div>
        </Link>
    );
}

export default AlbumCard;