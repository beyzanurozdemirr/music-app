from django.contrib.auth.models import User
from rest_framework.test import APITestCase

from .models import Album, Artist, Favorite, Playlist, Song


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


class FavoriteTests(MusicAPITestCase):
    def test_same_song_cannot_be_favorited_twice(self):
        self.client.force_authenticate(self.user)
        first = self.client.post('/api/favorites/', {'song_id': self.song.id})
        second = self.client.post('/api/favorites/', {'song_id': self.song.id})
        self.assertEqual(first.status_code, 201)
        self.assertEqual(second.status_code, 400)
        self.assertEqual(Favorite.objects.count(), 1)

    def test_different_users_can_favorite_same_song(self):
        Favorite.objects.create(user=self.admin, song=self.song)
        self.client.force_authenticate(self.user)
        response = self.client.post('/api/favorites/', {'song_id': self.song.id})
        self.assertEqual(response.status_code, 201)


class PlaylistTests(MusicAPITestCase):
    def setUp(self):
        super().setUp()
        self.playlist = Playlist.objects.create(user=self.user, name='Listem')
        self.client.force_authenticate(self.user)

    def post(self, action, song_id):
        return self.client.post(
            f'/api/playlists/{self.playlist.id}/{action}/', {'song_id': song_id}, format='json'
        )

    def test_add_and_remove_song(self):
        self.assertEqual(self.post('add_song', self.song.id).status_code, 200)
        self.assertEqual(self.playlist.songs.count(), 1)
        self.assertEqual(self.post('remove_song', self.song.id).status_code, 200)
        self.assertEqual(self.playlist.songs.count(), 0)

    def test_invalid_song_id_returns_404(self):
        for action in ('add_song', 'remove_song'):
            for song_id in ('abc', None, [1], 9999):
                with self.subTest(action=action, song_id=song_id):
                    self.assertEqual(self.post(action, song_id).status_code, 404)

    def test_only_owner_can_rename_playlist(self):
        url = f'/api/playlists/{self.playlist.id}/'
        self.assertEqual(self.client.patch(url, {'name': 'Yeni ad'}).status_code, 200)
        self.client.force_authenticate(self.admin)
        self.assertEqual(self.client.patch(url, {'name': 'Başkasının adı'}).status_code, 404)
        self.playlist.refresh_from_db()
        self.assertEqual(self.playlist.name, 'Yeni ad')

    def test_other_users_playlist_is_hidden(self):
        self.client.force_authenticate(self.admin)
        self.assertEqual(self.client.get(f'/api/playlists/{self.playlist.id}/').status_code, 404)


class OrderingTests(MusicAPITestCase):
    def test_songs_follow_order_then_id(self):
        second = self.create_song('İkinci')
        first = self.create_song('İlk')
        Song.objects.filter(id__in=[self.song.id, second.id]).update(order=5)
        expected = [first.id, self.song.id, second.id]

        playlist = Playlist.objects.create(user=self.user, name='Listem')
        playlist.songs.set([second, self.song, first])
        self.client.force_authenticate(self.user)

        songs = self.client.get('/api/songs/').data
        self.assertEqual([song['id'] for song in songs], expected)
        songs = self.client.get(f'/api/playlists/{playlist.id}/').data['songs']
        self.assertEqual([song['id'] for song in songs], expected)


class SearchTests(MusicAPITestCase):
    def search(self, text, url='/api/songs/'):
        return [item.get('title') or item['name'] for item in self.client.get(url, {'search': text}).data]

    def test_turkish_letters_and_case_do_not_matter(self):
        self.create_song('İstanbul Işıkları')
        self.create_song('ÇÖĞÜR')
        cases = {
            'İstanbul Işıkları': ('istanbul', 'İSTANBUL', 'ISTANBUL', 'ışık', 'IŞIK', 'isik', 'ışıkları istanbul'),
            'ÇÖĞÜR': ('çöğür', 'Çöğür', 'cogur'),
        }
        for title, texts in cases.items():
            for text in texts:
                with self.subTest(text):
                    self.assertEqual(self.search(text), [title])

    def test_unrelated_and_special_text_finds_nothing(self):
        for text in ('ankara', '%', '_'):
            with self.subTest(text):
                self.assertEqual(self.search(text), [])

    def test_artist_and_album_names_are_searched(self):
        album = Album.objects.create(title='Iğdır', artist=self.artist)
        Song.objects.filter(id=self.song.id).update(album=album)
        self.assertEqual(self.search('SANATÇI'), ['Şarkı'])
        self.assertEqual(self.search('ığdır'), ['Şarkı'])
        self.assertEqual(self.search('igdir', '/api/albums/'), ['Iğdır'])
        self.assertEqual(self.search('sanatci', '/api/artists/'), ['Sanatçı'])


class AlbumCoverTests(MusicAPITestCase):
    def cover(self):
        return self.client.get(f'/api/songs/{self.song.id}/').data['album_cover']

    def test_song_shows_album_cover_if_there_is_one(self):
        self.assertIsNone(self.cover())
        album = Album.objects.create(title='Albüm', artist=self.artist)
        Song.objects.filter(id=self.song.id).update(album=album)
        self.assertIsNone(self.cover())
        Album.objects.update(cover_image='albums/kapak.png')
        self.assertEqual(self.cover(), 'http://testserver/media/albums/kapak.png')


class QueryCountTests(MusicAPITestCase):
    def test_song_list_uses_single_query(self):
        for i in range(5):
            self.create_song(f'Şarkı {i}')
        with self.assertNumQueries(1):
            self.client.get('/api/songs/')
