from django.db.models import CharField, Transform, Value
from django.db.models.functions import Lower, Replace

# Büyük/küçük harf ve Türkçe karakter farkı aramayı etkilemesin: "istanbul" yazan
# "İstanbul"u, "sarki" yazan "Şarkı"yı bulabilsin. SQLite yalnızca İngilizce harfleri,
# PostgreSQL de i/İ dışındakileri eşleştirebildiği için harfleri kendimiz çeviriyoruz.
LETTERS = {
    'i': 'İIıÎî',
    's': 'Şş',
    'g': 'Ğğ',
    'c': 'Çç',
    'o': 'Öö',
    'u': 'ÜüÛû',
    'a': 'Ââ',
}


@CharField.register_lookup
class Fold(Transform):
    """Metni sade küçük harflere çevirir. Örnek kullanım: title__fold__contains='isik'"""
    lookup_name = 'fold'
    bilateral = True  # Aranan metne de aynı çevirme uygulanır

    def as_sql(self, compiler, connection, **extra_context):
        expression = self.lhs
        for plain, variants in LETTERS.items():
            for letter in variants:
                expression = Replace(expression, Value(letter), Value(plain))
        return compiler.compile(Lower(expression))
