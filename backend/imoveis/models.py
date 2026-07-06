from django.db import models

class Imovel(models.Model):
    numero_imovel_caixa = models.CharField(max_length=50, unique=True)
    titulo = models.TextField()
    imagem_url = models.TextField(null=True, blank=True)
    estado = models.CharField(max_length=10)
    cidade = models.CharField(max_length=100)
    cidade_codigo_caixa = models.CharField(max_length=50, null=True, blank=True)
    modalidade = models.CharField(max_length=100)
    codigo_modalidade_caixa = models.CharField(max_length=10)
    preco = models.FloatField()
    avaliacao = models.FloatField()
    ocupacao = models.CharField(max_length=50)
    link = models.TextField()
    
    # Detalhes e flags adicionais
    possui_condominio = models.BooleanField(default=False)
    iptu_pendente = models.BooleanField(default=False)
    sem_matricula_atualizada = models.BooleanField(default=True)
    acao_judicial = models.BooleanField(default=False)
    nao_averbado = models.BooleanField(default=False)
    
    # Detalhes do scraping secundário
    edital = models.TextField(null=True, blank=True)
    indicio_averbacao_positiva = models.BooleanField(default=False)
    ocupacao_detalhe = models.CharField(max_length=100, null=True, blank=True)
    nao_averbado_detalhe = models.BooleanField(default=False)
    
    criado_em = models.DateTimeField(auto_now_add=True)
    atualizado_em = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'imoveis'

    def __str__(self):
        return f"{self.cidade}/{self.estado} - {self.numero_imovel_caixa}"


class ConsultaCache(models.Model):
    estado = models.CharField(max_length=10)
    cidade = models.CharField(max_length=100)
    atualizado_em = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'consultas_cache'
        unique_together = ('estado', 'cidade')


class Favorito(models.Model):
    usuario = models.ForeignKey('usuarios.User', on_delete=models.CASCADE, related_name='favoritos')
    numero_imovel_caixa = models.CharField(max_length=50)
    criado_em = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'favoritos'
        unique_together = ('usuario', 'numero_imovel_caixa')

    def __str__(self):
        return f"User {self.usuario_id} - Imóvel {self.numero_imovel_caixa}"
