import os
import django

# Inicializa o ambiente Django para o script standalone
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from usuarios.models import User
from usuarios.auth_helpers import gerar_hash

def criar_usuario_admin():
    # Obtém credenciais das variáveis de ambiente ou usa defaults seguros
    admin_email = os.getenv("ADMIN_EMAIL", "admin@email.com")
    admin_password = os.getenv("ADMIN_PASSWORD", "admin123")
    admin_name = os.getenv("ADMIN_NAME", "Administrador")

    if not User.objects.filter(email=admin_email).exists():
        User.objects.create(
            nome=admin_name,
            email=admin_email,
            senha_hash=gerar_hash(admin_password),
            role='admin'
        )
        print(f"✨ [Sucesso] Usuário administrador criado: {admin_email}")
    else:
        # Se já existir, opcionalmente garante que ele seja admin
        user = User.objects.get(email=admin_email)
        if user.role != 'admin':
            user.role = 'admin'
            user.save()
            print(f"✨ [Sucesso] Usuário {admin_email} promovido para administrador.")
        else:
            print(f"ℹ️ [Info] Usuário administrador já existe e está ativo: {admin_email}")

if __name__ == "__main__":
    criar_usuario_admin()
