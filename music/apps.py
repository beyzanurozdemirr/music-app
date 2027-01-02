from django.apps import AppConfig


class MusicConfig(AppConfig):
    name = 'music'

    def ready(self):
        from . import lookups  # noqa: F401  (aramadaki "fold" çevirisini tanıtır)
