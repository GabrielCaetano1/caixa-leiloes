from django.urls import path
from imoveis.views import ListarImoveisView, ComparativoRegionalView, OportunidadesView, FavoritoView

urlpatterns = [
    path('', ListarImoveisView.as_view(), name='listar-imoveis'),
    path('comparativo-regional', ComparativoRegionalView.as_view(), name='comparativo-regional'),
    path('oportunidades', OportunidadesView.as_view(), name='oportunidades'),
    path('favoritos', FavoritoView.as_view(), name='favoritos'),
]
