from rest_framework import serializers
from usuarios.models import Roles, User

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'nome', 'email', 'role', 'ativo', 'criado_em']

class UserCreateSerializer(serializers.Serializer):
    nome = serializers.CharField(max_length=100)
    email = serializers.EmailField(max_length=255)
    senha = serializers.CharField(max_length=255, write_only=True)

class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField(max_length=255)
    senha = serializers.CharField(max_length=255, write_only=True)

class AdminUpdateSerializer(serializers.Serializer):
    nome = serializers.CharField(max_length=100, required=False)
    email = serializers.EmailField(max_length=255, required=False)
    senha = serializers.CharField(max_length=255, write_only=True, required=False)
    role = serializers.ChoiceField(choices=Roles.choices, required=False)
    ativo = serializers.BooleanField(required=False)

class UserUpdateSerializer(serializers.Serializer):
    nome = serializers.CharField(max_length=100, required=False)
    email = serializers.EmailField(max_length=255, required=False)
    senha = serializers.CharField(max_length=255, write_only=True, required=False)