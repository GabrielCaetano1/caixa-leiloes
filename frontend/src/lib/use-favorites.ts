"use client";

import { useCallback, useEffect, useState } from "react";
import type { ImovelEnriquecido } from "@/lib/types";

const STORAGE_KEY = "favoritos";

function carregarFavoritos(): ImovelEnriquecido[] {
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

  useEffect(() => {
    setFavoritos(carregarFavoritos());
  }, []);

  const salvar = useCallback((items: ImovelEnriquecido[]) => {
    setFavoritos(items);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, []);

  const isFavorito = useCallback(
    (id: string | null | undefined) => {
      if (!id) return false;
      return favoritos.some((f) => f.numero_imovel_caixa === id);
    },
    [favoritos],
  );

  const toggleFavorito = useCallback(
    (imovel: ImovelEnriquecido) => {
      const id = imovel.numero_imovel_caixa;
      if (!id) return;
      if (favoritos.some((f) => f.numero_imovel_caixa === id)) {
        salvar(favoritos.filter((f) => f.numero_imovel_caixa !== id));
      } else {
        salvar([...favoritos, imovel]);
      }
    },
    [favoritos, salvar],
  );

  return { favoritos, isFavorito, toggleFavorito };
}
