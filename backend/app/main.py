from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import ALLOWED_ORIGINS
from app.database import Base, engine
from app.routes.auth import router as auth_router
from app.routes.imoveis import router as imoveis_router


@asynccontextmanager
async def lifespan(_app: FastAPI):
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield


app = FastAPI(
    title="API Caixa Leilões",
    description="API RESTful para scraping e Due Diligence de imóveis de leilão da Caixa.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router, prefix="/auth")
app.include_router(imoveis_router)


@app.get("/", tags=["Status"])
def home():
    return {
        "status": "online",
        "mensagem": "API de Imóveis rodando 🚀",
        "documentacao": "/docs",
    }
