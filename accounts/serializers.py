from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from rest_framework import serializers


class RegisterSerializer(serializers.ModelSerializer):
    """Yeni kullanıcı kaydı için kullanılan serializer."""
    password = serializers.CharField(write_only=True)
    password2 = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ('username', 'email', 'password', 'password2')

    def validate(self, attrs):
        # İki şifre alanının aynı olduğunu kontrol ediyoruz
        if attrs['password'] != attrs['password2']:
            raise serializers.ValidationError({"password": "Şifreler eşleşmiyor."})
        # Kullanıcıyı da veriyoruz ki şifrenin ada veya e-postaya benzerliği denetlensin
        user = User(username=attrs['username'], email=attrs.get('email', ''))
        try:
            validate_password(attrs['password'], user)
        except ValidationError as err:
            raise serializers.ValidationError({"password": err.messages})
        return attrs

    def create(self, validated_data):
        # password2'yi veritabanına kaydetmeden çıkarıyoruz
        validated_data.pop('password2')
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data.get('email', ''),
            password=validated_data['password']
        )
        return user