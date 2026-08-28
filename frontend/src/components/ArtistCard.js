function ArtistCard({ artist }) {
    return (
        <div
            style={{
                width: '140px',
                marginRight: '16px',
                display: 'inline-block',
                textAlign: 'center',
                verticalAlign: 'top',
            }}
        >
            <div
                style={{
                    width: '140px',
                    height: '140px',
                    borderRadius: '50%',
                    backgroundColor: '#333',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#888',
                    overflow: 'hidden',
                    margin: '0 auto',
                }}
            >
                {artist.image ? (
                    <img
                        src={artist.image}
                        alt={artist.name}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                ) : (
                    'Foto Yok'
                )}
            </div>
            <div style={{ marginTop: '8px', fontWeight: 'bold', fontSize: '14px' }}>
                {artist.name}
            </div>
        </div>
    );
}

export default ArtistCard;