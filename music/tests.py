from django.contrib.auth.models import User
from rest_framework.test import APITestCase

from .models import Artist, Song


class MusicAPITestCase(APITestCase):
    """Testlerin ortak verisi: bir kullanıcı, bir yönetici ve bir şarkı."""

    def setUp(self):
        self.user = User.objects.create_user('ayse', password='gizli-sifre')
        self.admin = User.objects.create_user('admin', password='gizli-sifre', is_staff=True)
        self.artist = Artist.objects.create(name='Sanatçı')
        self.song = self.create_song('Şarkı')

    def create_song(self, title):
        return Song.objects.create(
            title=title, artist=self.artist, duration=180, audio_file='songs/ornek.mp3'
        )


class CatalogPermissionTests(MusicAPITestCase):
    def test_anyone_can_list_songs(self):
        response = self.client.get('/api/songs/')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 1)

    def test_regular_user_cannot_change_catalog(self):
        self.client.force_authenticate(self.user)
        self.assertEqual(self.client.delete(f'/api/songs/{self.song.id}/').status_code, 403)
        self.assertEqual(self.client.post('/api/artists/', {'name': 'Yeni'}).status_code, 403)
        self.assertEqual(
            self.client.post('/api/albums/', {'title': 'Yeni', 'artist': self.artist.id}).status_code,
            403,
        )
        self.assertTrue(Song.objects.filter(id=self.song.id).exists())

    def test_admin_can_change_catalog(self):
        self.client.force_authenticate(self.admin)
        self.assertEqual(self.client.post('/api/artists/', {'name': 'Yeni'}).status_code, 201)
        self.assertEqual(self.client.delete(f'/api/songs/{self.song.id}/').status_code, 204)
