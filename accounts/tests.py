from django.contrib.auth.models import User
from rest_framework.test import APITestCase


class RegisterTests(APITestCase):
    def register(self, **changes):
        data = {
            'username': 'ayse',
            'email': 'ayse@example.com',
            'password': 'Guclu-Sifre-42',
            'password2': 'Guclu-Sifre-42',
            **changes,
        }
        return self.client.post('/api/auth/register/', data)

    def test_user_can_register(self):
        response = self.register()
        self.assertEqual(response.status_code, 201)
        # Şifre yanıtta görünmemeli, veritabanında da düz metin olarak durmamalı
        self.assertNotIn('password', response.data)
        user = User.objects.get(username='ayse')
        self.assertNotEqual(user.password, 'Guclu-Sifre-42')
        self.assertTrue(user.check_password('Guclu-Sifre-42'))

    def test_invalid_data_is_rejected(self):
        cases = {
            'şifreler farklı': {'password2': 'Baska-Sifre-42'},
            'şifre zayıf': {'password': '12345', 'password2': '12345'},
            'şifre kullanıcı adıyla aynı': {
                'username': 'aysenur-yilmaz', 'password': 'aysenur-yilmaz', 'password2': 'aysenur-yilmaz',
            },
            'şifre e-postaya benziyor': {
                'email': 'mavi-kelebek@example.com', 'password': 'mavi-kelebek', 'password2': 'mavi-kelebek',
            },
            'kullanıcı adı boş': {'username': ''},
        }
        for name, changes in cases.items():
            with self.subTest(name):
                self.assertEqual(self.register(**changes).status_code, 400)
        self.assertEqual(User.objects.count(), 0)

    def test_username_must_be_unique(self):
        User.objects.create_user('ayse', password='Guclu-Sifre-42')
        response = self.register()
        self.assertEqual(response.status_code, 400)
        self.assertIn('username', response.data)

    def test_error_messages_are_turkish(self):
        # Arayüz bu mesajları kullanıcıya olduğu gibi gösteriyor
        response = self.register(username='')
        self.assertEqual(response.data['username'], ['Bu alan boş bırakılmamalı.'])

    def test_expired_token_does_not_block_registration(self):
        self.client.credentials(HTTP_AUTHORIZATION='Bearer suresi-dolmus-token')
        self.assertEqual(self.register().status_code, 201)

    def test_cannot_register_as_admin(self):
        self.register(is_staff=True, is_superuser=True)
        user = User.objects.get(username='ayse')
        self.assertFalse(user.is_staff)
        self.assertFalse(user.is_superuser)


class LoginTests(APITestCase):
    def setUp(self):
        User.objects.create_user('ayse', password='Guclu-Sifre-42')

    def login(self, password='Guclu-Sifre-42'):
        return self.client.post('/api/auth/login/', {'username': 'ayse', 'password': password})

    def test_access_token_opens_protected_endpoint(self):
        self.assertEqual(self.client.get('/api/playlists/').status_code, 401)
        token = self.login().data['access']
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')
        self.assertEqual(self.client.get('/api/playlists/').status_code, 200)

    def test_wrong_password_is_rejected(self):
        response = self.login('yanlis-sifre')
        self.assertEqual(response.status_code, 401)
        self.assertNotIn('access', response.data)

    def test_refresh_token_returns_new_access_token(self):
        refresh = self.login().data['refresh']
        response = self.client.post('/api/auth/login/refresh/', {'refresh': refresh})
        self.assertEqual(response.status_code, 200)
        self.assertIn('access', response.data)

    def test_invalid_refresh_token_is_rejected(self):
        response = self.client.post('/api/auth/login/refresh/', {'refresh': 'gecersiz'})
        self.assertEqual(response.status_code, 401)
