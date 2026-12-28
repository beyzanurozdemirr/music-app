#!/usr/bin/env bash
# Render her yayında bu dosyayı çalıştırır
set -o errexit

# Sunucunun diski kalıcı değil; veritabanı adresi unutulursa kullanıcılar kaybolmasın
: "${DATABASE_URL:?DATABASE_URL tanımlanmalı}"

pip install -r requirements.txt
python manage.py collectstatic --no-input
python manage.py migrate

# Ücretsiz planda terminal olmadığı için ilk yönetici burada oluşturulur
if [ -n "$DJANGO_SUPERUSER_USERNAME" ] && [ -n "$DJANGO_SUPERUSER_PASSWORD" ]; then
    python manage.py createsuperuser --no-input || echo "Yönetici oluşturulmadı (zaten var olabilir)."
fi
