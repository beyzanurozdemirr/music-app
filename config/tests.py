import os
import runpy
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

from django.conf import settings
from django.core.exceptions import ImproperlyConfigured
from django.test import RequestFactory, SimpleTestCase
from django.urls import resolve
from django.views.static import serve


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
    def test_media_is_served_when_debug_is_off(self):
        # Testler DEBUG=False ile çalışır
        with TemporaryDirectory() as folder:
            (Path(folder) / 'ornek.mp3').write_bytes(b'ses')
            response = serve(RequestFactory().get('/'), **{
                **resolve('/media/ornek.mp3').kwargs, 'document_root': folder,
            })
            content = b''.join(response.streaming_content)
            response.close()  # Windows açık dosyanın silinmesine izin vermiyor
            self.assertEqual(content, b'ses')
