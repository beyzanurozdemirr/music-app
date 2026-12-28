# Aurary 🎶

Django REST Framework backend'i ve React arayüzü olan bir müzik dinleme uygulaması.

## Özellikler

- Kayıt olma ve JWT ile giriş; süresi dolan oturum otomatik yenilenir
- Sanatçı, albüm ve şarkıları listeleme
- Şarkı adı, sanatçı veya albüme göre arama
- Çalma listesi oluşturma, şarkı ekleme ve çıkarma
- Şarkıları favorilere ekleme
- Önceki/sonraki düğmeleri, ilerleme çubuğu ve ses ayarı olan, şarkı bitince sıradakine geçen player
- Kataloğu (sanatçı, albüm, şarkı) yalnızca yöneticiler değiştirebilir

## Kurulum

Python 3.12 veya üstü ve Node.js gerekir.

### Backend

```bash
python -m venv .venv
source .venv/bin/activate      # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

API `http://127.0.0.1:8000/api/` adresinde çalışır. Sanatçı, albüm ve şarkıları
`http://127.0.0.1:8000/admin/` adresindeki yönetim panelinden ekleyebilirsin.

### Frontend

Backend açıkken ikinci bir terminalde:

```bash
cd frontend
npm ci
npm start
```

Uygulama `http://localhost:3000` adresinde açılır.

## Ortam değişkenleri

Yerel geliştirmede hiçbirini tanımlamak gerekmez. Django bunları terminalden okur, `.env` dosyasını
kendiliğinden yüklemez.

| Değişken | Açıklama | Varsayılan |
| --- | --- | --- |
| `DJANGO_DEBUG` | Hata ayıklama modu (`true` / `false`) | `true` |
| `DJANGO_SECRET_KEY` | Gizli anahtar; debug kapalıyken zorunlu | Yerel anahtar |
| `DJANGO_ALLOWED_HOSTS` | Virgülle ayrılmış alan adları | Boş |
| `DJANGO_CORS_ORIGINS` | API'ye erişebilen, virgülle ayrılmış arayüz adresleri | `http://localhost:3000,http://127.0.0.1:3000` |

Arayüzün bağlanacağı API adresi `REACT_APP_API_URL` ile değiştirilir (varsayılan
`http://127.0.0.1:8000/api`). `frontend/.env.local` dosyasına yazılabilir; değer derleme sırasında
okunduğu için değişiklikten sonra `npm start` veya `npm run build` yeniden çalıştırılmalıdır.

## API uçları

Tüm adresler `/api/` ile başlar. Giriş gerektiren isteklerde
`Authorization: Bearer <access token>` başlığı gönderilir.

| Adres | Yöntem | Açıklama | Erişim |
| --- | --- | --- | --- |
| `auth/register/` | POST | Yeni kullanıcı kaydı | Herkes |
| `auth/login/` | POST | Access ve refresh token al | Herkes |
| `auth/login/refresh/` | POST | Access token'ı yenile | Herkes |
| `artists/`, `albums/`, `songs/` | GET | Listele; `<id>/` ile tek kayıt | Herkes |
| `artists/`, `albums/`, `songs/` | POST, PUT, PATCH, DELETE | Ekle, değiştir, sil | Yönetici |
| `playlists/` | GET, POST, PUT, PATCH, DELETE | Kendi çalma listelerin | Giriş yapan |
| `playlists/<id>/add_song/` | POST | Şarkı ekle: `{"song_id": 3}` | Giriş yapan |
| `playlists/<id>/remove_song/` | POST | Şarkı çıkar: `{"song_id": 3}` | Giriş yapan |
| `favorites/` | GET, POST, DELETE | Favorilerin; eklerken `{"song_id": 3}` | Giriş yapan |

Arama ve filtreleme:

- `?search=...` sanatçı, albüm ve şarkılarda arar
- `albums/?artist=<id>` ve `songs/?artist=<id>&album=<id>` sonuçları filtreler

## Testler

```bash
python manage.py test

cd frontend
npm test
```
