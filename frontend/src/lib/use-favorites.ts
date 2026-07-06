"use client";

import { useCallback, useEffect, useState } from "react";
import type { ImovelEnriquecido } from "@/lib/types";
import { desfavoritar, favoritar, listarFavoritos } from "./api";
import { useAuth } from "./auth-context";

const STORAGE_KEY = "favoritos";

function carregarFavoritosLocal(): ImovelEnriquecido[] {
  if (typeof window === "undefined") return [];
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? (JSON.parse(data) as ImovelEnriquecido[]) : [];
  } catch {
    return [];
  }
}

export function useFavorites() {
  const [favoritos, setFavoritos] = useState<ImovelEnriquecido[]>([]);
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    const carregar = async () => {
      if (isAuthenticated) {
        try {
          const backendFavs = await listarFavoritos();
          setFavoritos(backendFavs);
          localStorage.setItem(STORAGE_KEY, JSON.stringify(backendFavs));
        } catch {
          setFavoritos(carregarFavoritosLocal());
        }
      } else {
        setFavoritos(carregarFavoritosLocal());
      }
    };
    carregar();
  }, [isAuthenticated]);

  const toggleFavorito = useCallback(
    async (imovel: ImovelEnriquecido) => {
      const id = imovel.numero_imovel_caixa;
      if (!id) return;

      const jaFavoritado = favoritos.some((f) => f.numero_imovel_caixa === id);
      let novosFavoritos: ImovelEnriquecido[];

      if (jaFavoritado) {
        novosFavoritos = favoritos.filter((f) => f.numero_imovel_caixa !== id);
        setFavoritos(novosFavoritos);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(novosFavoritos));

        if (isAuthenticated) {
          try {
            await desfavoritar(id);
          } catch (e) {
            console.error("Erro ao remover favorito no backend:", e);
          }
        }
      } else {
        novosFavoritos = [...favoritos, imovel];
        setFavoritos(novosFavoritos);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(novosFavoritos));

        if (isAuthenticated) {
          try {
            await favoritar(id, imovel);
          } catch (e) {
            console.error("Erro ao favoritar no backend:", e);
          }
        }
      }
    },
    [favoritos, isAuthenticated],
  );

  const isFavorito = useCallback(
    (id: string | null | undefined) => {
      if (!id) return false;
      return favoritos.some((f) => f.numero_imovel_caixa === id);
    },
    [favoritos],
  );

  return { favoritos, isFavorito, toggleFavorito };
}
