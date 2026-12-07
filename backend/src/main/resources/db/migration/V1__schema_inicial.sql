-- Schema inicial do RC Leilões (substitui o modelo Django: users, imoveis, consultas_cache, favoritos).
-- Convenções: dinheiro em NUMERIC(14,2); enums como VARCHAR + CHECK; datas em TIMESTAMPTZ.

CREATE TABLE usuario (
    id             BIGSERIAL PRIMARY KEY,
    nome           VARCHAR(100)  NOT NULL,
    email          VARCHAR(255)  NOT NULL,
    senha_hash     VARCHAR(255)  NOT NULL,
    papel          VARCHAR(20)   NOT NULL DEFAULT 'user' CHECK (papel IN ('user', 'admin')),
    ativo          BOOLEAN       NOT NULL DEFAULT TRUE,
    criado_em      TIMESTAMPTZ   NOT NULL DEFAULT now(),
    ultimo_login_em TIMESTAMPTZ
);
-- e-mail sem diferenciar maiúsculas/minúsculas (a aplicação também normaliza para minúsculas)
CREATE UNIQUE INDEX uk_usuario_email_lower ON usuario (lower(email));

CREATE TABLE uf (
    sigla VARCHAR(2)   PRIMARY KEY,
    nome  VARCHAR(40)  NOT NULL
);

CREATE TABLE cidade (
    id               BIGSERIAL PRIMARY KEY,
    uf_sigla         VARCHAR(2)    NOT NULL REFERENCES uf (sigla),
    nome             VARCHAR(100)  NOT NULL,
    nome_normalizado VARCHAR(100)  NOT NULL,   -- minúsculas, sem acento: busca e deduplicação
    codigo_caixa     VARCHAR(50),
    CONSTRAINT uk_cidade_uf_nome UNIQUE (uf_sigla, nome_normalizado)
);
CREATE INDEX ix_cidade_nome_normalizado ON cidade (nome_normalizado);

CREATE TABLE modalidade (
    codigo_caixa VARCHAR(10)  PRIMARY KEY,
    nome         VARCHAR(100) NOT NULL
);

CREATE TABLE imovel (
    id                     BIGSERIAL PRIMARY KEY,
    numero_caixa           VARCHAR(50)    NOT NULL,
    cidade_id              BIGINT         NOT NULL REFERENCES cidade (id),
    modalidade_codigo      VARCHAR(10)    NOT NULL REFERENCES modalidade (codigo_caixa),
    tipo_imovel            VARCHAR(50),
    endereco               TEXT,
    bairro                 VARCHAR(100),
    area_m2                NUMERIC(12,2),
    quartos                SMALLINT,
    vagas                  SMALLINT,
    titulo_original        TEXT           NOT NULL,   -- texto bruto da fonte; não é fonte de verdade
    imagem_url             TEXT,
    link                   TEXT           NOT NULL,
    edital_url             TEXT,
    preco                  NUMERIC(14,2)  NOT NULL CHECK (preco >= 0),
    avaliacao              NUMERIC(14,2)  NOT NULL CHECK (avaliacao >= 0),
    ocupacao               VARCHAR(30)    NOT NULL DEFAULT 'DESCONHECIDO'
        CHECK (ocupacao IN ('DESOCUPADO', 'OCUPADO', 'PROVAVELMENTE_OCUPADO', 'DESCONHECIDO')),
    ocupacao_detalhe       VARCHAR(100),
    situacao               VARCHAR(20)    NOT NULL DEFAULT 'ATIVO' CHECK (situacao IN ('ATIVO', 'RETIRADO')),
    primeira_vez_visto_em  TIMESTAMPTZ    NOT NULL DEFAULT now(),
    ultima_vez_visto_em    TIMESTAMPTZ    NOT NULL DEFAULT now(),
    atualizado_em          TIMESTAMPTZ    NOT NULL DEFAULT now(),
    CONSTRAINT uk_imovel_numero_caixa UNIQUE (numero_caixa)
);
CREATE INDEX ix_imovel_cidade_situacao ON imovel (cidade_id, situacao);
CREATE INDEX ix_imovel_modalidade      ON imovel (modalidade_codigo);
CREATE INDEX ix_imovel_preco           ON imovel (preco);

-- Sinais jurídicos/documentais: distinguem fato confirmado de indício heurístico.
-- Ausência de linha = sem informação. MATRICULA_ATUALIZADA/CONFIRMADO = matrícula atualizada conferida
-- (sem ela, a análise assume matrícula não verificada, como o backend antigo).
CREATE TABLE imovel_sinal (
    imovel_id BIGINT      NOT NULL REFERENCES imovel (id) ON DELETE CASCADE,
    tipo      VARCHAR(40) NOT NULL CHECK (tipo IN
        ('CONDOMINIO', 'IPTU', 'ACAO_JUDICIAL', 'NAO_AVERBADO', 'MATRICULA_ATUALIZADA', 'AVERBACAO_POSITIVA')),
    valor     VARCHAR(20) NOT NULL CHECK (valor IN ('CONFIRMADO', 'INDICIO', 'DESCONHECIDO')),
    fonte     VARCHAR(20) NOT NULL CHECK (fonte IN ('LISTA', 'DETALHE', 'MANUAL')),
    PRIMARY KEY (imovel_id, tipo)
);

-- Uma linha por mudança de preço/avaliação/ocupação (não por coleta).
CREATE TABLE imovel_historico (
    id           BIGSERIAL PRIMARY KEY,
    imovel_id    BIGINT        NOT NULL REFERENCES imovel (id) ON DELETE CASCADE,
    preco        NUMERIC(14,2) NOT NULL,
    avaliacao    NUMERIC(14,2) NOT NULL,
    ocupacao     VARCHAR(30)   NOT NULL,
    capturado_em TIMESTAMPTZ   NOT NULL DEFAULT now()
);
CREATE INDEX ix_imovel_historico_imovel ON imovel_historico (imovel_id, capturado_em DESC);

CREATE TABLE analise (
    imovel_id         BIGINT PRIMARY KEY REFERENCES imovel (id) ON DELETE CASCADE,
    versao_regras     INTEGER       NOT NULL,
    desconto          NUMERIC(7,2)  NOT NULL,
    score_financeiro  INTEGER       NOT NULL,
    score_final       INTEGER       NOT NULL,
    decisao           VARCHAR(10)   NOT NULL CHECK (decisao IN ('COMPRAR', 'ANALISAR', 'EVITAR')),
    relatorio         JSONB         NOT NULL,   -- relatório completo (financeiro, jurídico, documentação, mercado)
    calculado_em      TIMESTAMPTZ   NOT NULL DEFAULT now()
);
CREATE INDEX ix_analise_score ON analise (score_final DESC);

CREATE TABLE narrativa (
    imovel_id  BIGINT PRIMARY KEY REFERENCES imovel (id) ON DELETE CASCADE,
    texto      TEXT,
    fonte      VARCHAR(20)  NOT NULL,
    modelo     VARCHAR(60),
    erro       TEXT,
    gerado_em  TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE favorito (
    usuario_id BIGINT      NOT NULL REFERENCES usuario (id) ON DELETE CASCADE,
    imovel_id  BIGINT      NOT NULL REFERENCES imovel (id) ON DELETE CASCADE,
    criado_em  TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (usuario_id, imovel_id)
);
CREATE INDEX ix_favorito_imovel ON favorito (imovel_id);

CREATE TABLE coleta_execucao (
    id              BIGSERIAL PRIMARY KEY,
    uf_sigla        VARCHAR(2)   REFERENCES uf (sigla),
    iniciada_em     TIMESTAMPTZ  NOT NULL DEFAULT now(),
    terminada_em    TIMESTAMPTZ,
    status          VARCHAR(20)  NOT NULL CHECK (status IN ('EM_ANDAMENTO', 'OK', 'PARCIAL', 'FALHA', 'BLOQUEADO')),
    itens_lidos     INTEGER      NOT NULL DEFAULT 0,
    itens_novos     INTEGER      NOT NULL DEFAULT 0,
    itens_alterados INTEGER      NOT NULL DEFAULT 0,
    erro            TEXT
);
