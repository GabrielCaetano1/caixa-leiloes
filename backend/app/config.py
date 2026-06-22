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

# Configurações de IA (se houver integração futura ou atual no relatorio_narrativo)
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
OPENAI_MODEL = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
