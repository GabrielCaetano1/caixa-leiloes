from django.urls import path
from usuarios.views import RegisterView, LoginView, LogoutView, MeView, AdminUpdateView, ListUsers

urlpatterns = [
    path('register', RegisterView.as_view(), name='register'),
    path('login', LoginView.as_view(), name='login'),
    path('logout', LogoutView.as_view(), name='logout'),
    path('me', MeView.as_view(), name='me'),
    path('users', ListUsers.as_view(), name='list-users'),
    path('users/<int:user_id>', AdminUpdateView.as_view(), name='admin-update'),
]
