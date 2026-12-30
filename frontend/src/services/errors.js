const FIELD_LABELS = {
    username: 'Kullanıcı adı',
    email: 'E-posta',
    password: 'Şifre',
    password2: 'Şifre (tekrar)',
};

// API hatasını kullanıcıya gösterilecek mesaj listesine çevirir.
// Hangi alanın hatalı olduğu bilinmiyorsa fallback mesajı kullanılır.
export function getErrorMessages(err, fallback) {
    if (!err.response) return ['Sunucuya ulaşılamadı. Bağlantını kontrol edip tekrar dene.'];

    const { status, data } = err.response;
    if (status >= 500) return ['Sunucuda bir hata oluştu. Biraz sonra tekrar dene.'];
    if (status !== 400 || !data || typeof data !== 'object') return [fallback];

    // Django REST hataları { alan: ['mesaj', ...] } biçiminde gönderir
    const messages = Object.entries(data).flatMap(([field, errors]) =>
        [errors].flat().map((message) =>
            FIELD_LABELS[field] ? `${FIELD_LABELS[field]}: ${message}` : String(message)
        )
    );
    return messages.length > 0 ? messages : [fallback];
}

// Ayrıntıyı konsola yazar, kullanıcıya gösterilecek tek mesajı döndürür
export function describeError(err, fallback) {
    console.error(fallback, err);
    return getErrorMessages(err, fallback)[0];
}
