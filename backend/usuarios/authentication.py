from rest_framework import authentication
from rest_framework import exceptions
import jwt
from django.conf import settings
from usuarios.models import User

class JWTAuthentication(authentication.BaseAuthentication):
    def authenticate(self, request):
        token = request.COOKIES.get(settings.COOKIE_NAME)
        if not token:
            return None
        
        try:
            payload = jwt.decode(token, settings.JWT_SECRET, algorithms=[settings.JWT_ALGORITHM])
            user_id = int(payload.get("sub"))
        except jwt.PyJWTError:
            return None
            
        try:
            user = User.objects.get(id=user_id, ativo=True)
        except User.DoesNotExist:
            return None
            
        return (user, None)
