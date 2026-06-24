import os
from typing import List

# Tenta carregar o arquivo .env se o python-dotenv estiver instalado
try:
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:
    pass

# Configurações de CORS
CORS_ORIGINS_RAW = os.getenv(
    "CORS_ORIGINS",
    "http://127.0.0.1:5173,http://localhost:5173,http://localhost:3000"
)
ALLOWED_ORIGINS: List[str] = [
    origin.strip() for origin in CORS_ORIGINS_RAW.split(",") if origin.strip()
]

# Configurações do banco de dados
_DATABASE_URL = os.getenv("DATABASE_URL", "sqlite+aiosqlite:///./caixa.db")

# O Railway injeta DATABASE_URL como "postgresql://" ou "postgres://",
# mas o SQLAlchemy com asyncpg precisa de "postgresql+asyncpg://"
if _DATABASE_URL.startswith("postgres://"):
    _DATABASE_URL = _DATABASE_URL.replace("postgres://", "postgresql+asyncpg://", 1)
elif _DATABASE_URL.startswith("postgresql://"):
    _DATABASE_URL = _DATABASE_URL.replace("postgresql://", "postgresql+asyncpg://", 1)

DATABASE_URL = _DATABASE_URL

# Ambiente
IS_PRODUCTION = os.getenv("RAILWAY_ENVIRONMENT") is not None or os.getenv("NODE_ENV") == "production"

# Configurações de JWT e autenticação
JWT_SECRET = os.getenv("JWT_SECRET", "troque-esta-chave-em-producao")
JWT_ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "10080"))  # 7 dias
COOKIE_NAME = "access_token"
COOKIE_SECURE = os.getenv("COOKIE_SECURE", "true" if IS_PRODUCTION else "false").lower() == "true"

# Configurações de IA
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
OPENAI_MODEL = os.getenv("OPENAI_MODEL", "gpt-4o-mini")