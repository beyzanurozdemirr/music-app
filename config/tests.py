import os
import runpy
from unittest.mock import patch

from django.conf import settings
from django.core.exceptions import ImproperlyConfigured
from django.test import SimpleTestCase


def load_settings(**env):
    """settings.py dosyasını yalnızca verilen DJANGO_ değişkenleriyle baştan çalıştırır."""
    clean = {key: value for key, value in os.environ.items() if not key.startswith('DJANGO_')}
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
