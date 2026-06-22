from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes.imoveis import router as imoveis_router
from app.config import ALLOWED_ORIGINS

app = FastAPI(
    title="API Caixa Leilões",
    description="API RESTful para scraping e Due Diligence de imóveis de leilão da Caixa.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Registra o roteador de imóveis
app.include_router(imoveis_router)


@app.get("/", tags=["Status"])
def home():
    return {
        "status": "online",
        "mensagem": "API de Imóveis rodando 🚀",
        "documentacao": "/docs"
    }