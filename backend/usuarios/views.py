from rest_framework import status, permissions
from rest_framework.views import APIView
from rest_framework.response import Response
from usuarios.models import User
from usuarios.serializers import UserSerializer, UserCreateSerializer, LoginSerializer, AdminUpdateSerializer, UserUpdateSerializer
from usuarios.auth_helpers import gerar_hash, verificar_senha, criar_token, configurar_cookie
from usuarios.permissions import IsAdmin
from django.conf import settings

class RegisterView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = UserCreateSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
        email = serializer.validated_data['email']
        if User.objects.filter(email=email).exists():
            return Response({"detail": "Email já cadastrado"}, status=status.HTTP_400_BAD_REQUEST)
        
        user = User.objects.create(
            nome=serializer.validated_data['nome'],
            email=email,
            senha_hash=gerar_hash(serializer.validated_data['senha'])
        )
        
        token = criar_token(user)
        response = Response(UserSerializer(user).data)
        configurar_cookie(response, token)
        return response

class LoginView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
        email = serializer.validated_data['email']
        senha = serializer.validated_data['senha']
        
        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            return Response({"detail": "Email ou senha inválidos"}, status=status.HTTP_401_UNAUTHORIZED)
            
        if not verificar_senha(senha, user.senha_hash):
            return Response({"detail": "Email ou senha inválidos"}, status=status.HTTP_401_UNAUTHORIZED)
            
        if not user.ativo:
            return Response({"detail": "Usuário desativado"}, status=status.HTTP_403_FORBIDDEN)
            
        token = criar_token(user)
        response = Response(UserSerializer(user).data)
        configurar_cookie(response, token)
        return response

class LogoutView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        response = Response({"mensagem": "Deslogado com sucesso"})
        response.delete_cookie(settings.COOKIE_NAME, path="/")
        return response

class MeView(APIView):
    def get(self, request):
        return Response(UserSerializer(request.user).data)
    
    def patch(self, request):
        serializer = UserUpdateSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
        user = request.user
        data = serializer.validated_data

        if 'nome' in data:
            user.nome = data['nome']
        if 'email' in data:
            if User.objects.filter(email=data['email']).exclude(id=user.id).exists():
                return Response({"detail": "Email já cadastrado"}, status=status.HTTP_400_BAD_REQUEST)
            user.email = data['email']
        if 'senha' in data:
            user.senha_hash = gerar_hash(data['senha'])

        user.save()
        return Response(UserSerializer(user).data)
    
class AdminUpdateView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsAdmin]

    def patch(self, request, user_id):
        try:
            user = User.objects.get(id=user_id)
        except User.DoesNotExist:
            return Response({"detail": "Usuário não encontrado"},
                            status=status.HTTP_404_NOT_FOUND)
        serializer = AdminUpdateSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors,
                            status=status.HTTP_400_BAD_REQUEST)
        
        data = serializer.validated_data

        if 'nome' in data:
            user.nome = data['nome']
        if 'email' in data:
            if User.objects.filter(email=data['email']).exclude(id=user.id).exists():
                return Response({"detail": "Email já cadastrado"}, status=status.HTTP_400_BAD_REQUEST)
            user.email = data['email']
        if 'senha' in data:
            user.senha_hash = gerar_hash(data['senha'])
        if 'role' in data:
            user.role = data['role']
        if 'ativo' in data:
            user.ativo = data['ativo']

        user.save()
        return Response(UserSerializer(user).data)

    def delete(self, request, user_id):
        try:
            user = User.objects.get(id=user_id)
        except User.DoesNotExist:
            return Response({"detail": "Usuário não encontrado"},
                            status=status.HTTP_400_BAD_REQUEST)
        
        user.delete()
        return Response(status=status.HTTP_400_BAD_REQUEST)

class ListUsers(APIView):
    permission_classes = [permissions.IsAuthenticated, IsAdmin]

    def get(self, request):
        usuarios = User.objects.all().order_by('-criado_em')
        serializer = UserSerializer(usuarios, many=True)
        return Response(serializer.data)
    
