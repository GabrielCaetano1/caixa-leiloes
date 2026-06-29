from django.contrib import admin
from django.urls import path, include
from django.http import JsonResponse

def home(request):
    return JsonResponse({
        "status": "online",
        "mensagem": "API de Imoveis rodando (Django) 🚀",
        "documentacao": "/docs",
    })

urlpatterns = [
    path('', home, name='home'),
    path('admin/', admin.site.urls),
    path('auth/', include('usuarios.urls')),
    path('imoveis/', include('imoveis.urls')),
]
