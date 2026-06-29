from django.db import models
from django.utils import timezone

class Roles(models.TextChoices):
    USER = 'user', 'Usuário'
    ADMIN = 'admin', 'Administrador'



class User(models.Model):
    nome = models.CharField(max_length=100)
    email = models.EmailField(max_length=255, unique=True)
    senha_hash = models.CharField(max_length=255)
    role = models.CharField(
        max_length=20,
        choices=Roles.choices,
        default=Roles.USER,
        verbose_name='Função do usuário'
    )
    ativo = models.BooleanField(default=True)
    criado_em = models.DateTimeField(default=timezone.now)

    class Meta:
        db_table = 'users'

    @property
    def is_authenticated(self):
        return True

    @property
    def is_anonymous(self):
        return False

    @property
    def is_active(self):
        return self.ativo

    def __str__(self):
        return self.email
