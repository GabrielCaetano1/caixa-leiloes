from rest_framework.permissions import BasePermission

class IsAdmin(BasePermission):
    """
    Permissao personalizada para verificar se o usuário é um administrador.
    """

    def has_permission(self, request, view):
        # Verifica se o usuário está autenticado e é um superusuário
        return request.user.is_authenticated and request.user.role == 'admin'