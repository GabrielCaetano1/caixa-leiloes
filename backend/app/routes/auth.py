from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import JSONResponse
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.usuario import User
from app.schemas.auth import LoginRequest, MensagemResponse, UserCreate, UserResponse
from app.services.auth import (
    COOKIE_NAME,
    configurar_cookie,
    criar_token,
    gerar_hash,
    get_current_user,
    verificar_senha,
)

router = APIRouter(tags=["Autenticação"])


@router.post("/register", response_model=UserResponse)
async def register(data: UserCreate, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).where(User.email == data.email))
    if result.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Email já cadastrado")

    user = User(
        nome=data.nome,
        email=data.email,
        senha_hash=gerar_hash(data.senha),
    )
    db.add(user)
    await db.commit()
    await db.refresh(user)

    token = criar_token(user.id)
    response = JSONResponse(
        content=UserResponse.model_validate(user).model_dump(mode="json"),
    )
    configurar_cookie(response, token)
    return response


@router.post("/login", response_model=UserResponse)
async def login(data: LoginRequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).where(User.email == data.email))
    user = result.scalar_one_or_none()

    if not user or not verificar_senha(data.senha, user.senha_hash):
        raise HTTPException(status_code=401, detail="Email ou senha inválidos")
    if not user.ativo:
        raise HTTPException(status_code=403, detail="Usuário desativado")

    token = criar_token(user.id)
    response = JSONResponse(
        content=UserResponse.model_validate(user).model_dump(mode="json"),
    )
    configurar_cookie(response, token)
    return response


@router.post("/logout", response_model=MensagemResponse)
async def logout():
    response = JSONResponse(content={"mensagem": "Deslogado com sucesso"})
    response.delete_cookie(COOKIE_NAME, path="/")
    return response


@router.get("/me", response_model=UserResponse)
async def me(usuario: User = Depends(get_current_user)):
    return usuario
