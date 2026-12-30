import os
import runpy
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

from django.conf import settings
from django.core.exceptions import ImproperlyConfigured
from django.test import RequestFactory, SimpleTestCase
from django.urls import resolve


def load_settings(**env):
    """settings.py dosyasını yalnızca verilen değişkenlerle baştan çalıştırır."""
    prefixes = ('DJANGO_', 'RENDER_', 'DATABASE_')
    clean = {key: value for key, value in os.environ.items() if not key.startswith(prefixes)}
    with patch.dict(os.environ, {**clean, **env}, clear=True):
        return runpy.run_path(str(settings.BASE_DIR / 'config' / 'settings.py'))


class EnvironmentSettingsTests(SimpleTestCase):
    def test_local_defaults_work_without_variables(self):
        result = load_settings()
        self.assertTrue(result['DEBUG'])
        self.assertTrue(result['SECRET_KEY'])
        self.assertEqual(
            result['CORS_ALLOWED_ORIGINS'], ['http://localhost:3000', 'http://127.0.0.1:3000']
        )

    def test_values_are_read_from_environment(self):
        result = load_settings(
            DJANGO_DEBUG='false',
            DJANGO_SECRET_KEY='test-anahtari',
            DJANGO_ALLOWED_HOSTS='ornek.com, www.ornek.com',
            DJANGO_CORS_ORIGINS='https://ornek.com',
        )
        self.assertFalse(result['DEBUG'])
        self.assertEqual(result['SECRET_KEY'], 'test-anahtari')
        self.assertEqual(result['ALLOWED_HOSTS'], ['ornek.com', 'www.ornek.com'])
        self.assertEqual(result['CORS_ALLOWED_ORIGINS'], ['https://ornek.com'])

    def test_secret_key_is_required_when_debug_is_off(self):
        with self.assertRaises(ImproperlyConfigured):
            load_settings(DJANGO_DEBUG='false')

    def test_database_is_sqlite_unless_url_is_given(self):
        local = load_settings()['DATABASES']['default']
        self.assertEqual(local['ENGINE'], 'django.db.backends.sqlite3')
        self.assertEqual(Path(local['NAME']), settings.BASE_DIR / 'db.sqlite3')

        remote = load_settings(DATABASE_URL='postgresql://u:p@db.ornek.com/muzik')
        self.assertEqual(remote['DATABASES']['default']['ENGINE'], 'django.db.backends.postgresql')

    def test_render_hostname_is_allowed(self):
        result = load_settings(RENDER_EXTERNAL_HOSTNAME='ornek.onrender.com')
        self.assertIn('ornek.onrender.com', result['ALLOWED_HOSTS'])


class MediaTests(SimpleTestCase):
    # Testler DEBUG=False ile çalışır
    def get(self, **headers):
        """10 baytlık örnek dosyayı ister, yanıtı ve içeriğini döndürür."""
        match = resolve('/media/ornek.mp3')
        with TemporaryDirectory() as folder:
            (Path(folder) / 'ornek.mp3').write_bytes(b'0123456789')
            request = RequestFactory().get('/', headers=headers)
            response = match.func(request, **{**match.kwargs, 'document_root': folder})
            content = b''.join(response)
            response.close()  # Windows açık dosyanın silinmesine izin vermiyor
        return response, content

    def test_media_is_served_when_debug_is_off(self):
        response, content = self.get()
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response['Accept-Ranges'], 'bytes')
        self.assertEqual(content, b'0123456789')

    def test_requested_part_is_served(self):
        cases = {
            'bytes=4-': (b'456789', 'bytes 4-9/10'),
            'bytes=2-5': (b'2345', 'bytes 2-5/10'),
            'bytes=8-99': (b'89', 'bytes 8-9/10'),
            'bytes=-3': (b'789', 'bytes 7-9/10'),
        }
        for value, (expected, content_range) in cases.items():
            with self.subTest(value):
                response, content = self.get(Range=value)
                self.assertEqual(response.status_code, 206)
                self.assertEqual(content, expected)
                self.assertEqual(response['Content-Range'], content_range)
                self.assertEqual(response['Content-Length'], str(len(expected)))

    def test_part_after_end_of_file_is_rejected(self):
        for value in ('bytes=10-', 'bytes=-0'):
            with self.subTest(value):
                response, _ = self.get(Range=value)
                self.assertEqual(response.status_code, 416)
                self.assertEqual(response['Content-Range'], 'bytes */10')

    def test_whole_file_is_served_when_part_cannot_be_used(self):
        cases = {
            'geçersiz başlık': {'Range': 'bytes=abc'},
            'ters aralık': {'Range': 'bytes=5-2'},
            'dosya değişmiş': {'Range': 'bytes=4-', 'If-Range': 'Mon, 01 Jan 2024 00:00:00 GMT'},
        }
        for name, headers in cases.items():
            with self.subTest(name):
                response, content = self.get(**headers)
                self.assertEqual(response.status_code, 200)
                self.assertEqual(content, b'0123456789')
