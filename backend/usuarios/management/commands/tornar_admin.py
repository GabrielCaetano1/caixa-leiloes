from django.core.management.base import BaseCommand
from usuarios.models import User

class Command(BaseCommand):
    def add_arguments(self, parser):
        parser.add_argument('email', type=str, help='Email do usuário a ser promovido a administrador')

    def handle(self, *args, **options):
        user = User.objects.get(email=options['email'])
        user.role = 'admin'
        user.save()
        self.stdout.write(f'{user.email} agora é admin')