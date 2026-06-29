from django.urls import path
from imoveis.views import ListarImoveisView, ComparativoRegionalView, OportunidadesView

urlpatterns = [
    path('', ListarImoveisView.as_view(), name='listar-imoveis'),
    path('comparativo-regional', ComparativoRegionalView.as_view(), name='comparativo-regional'),
    path('oportunidades', OportunidadesView.as_view(), name='oportunidades'),
]
