import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { desfavoritar, favoritar, listarFavoritos } from "./api";
import { useAuth } from "./auth-context";
import type { ImovelEnriquecido } from "./types";

interface FavoritesContextType {
  favoritos: ImovelEnriquecido[];
  carregando: boolean;
  /** Mensagem do último erro ao favoritar/desfavoritar (some ao tentar de novo). */
  erro: string | null;
  isFavorito: (id: string | null | undefined) => boolean;
  toggleFavorito: (imovel: ImovelEnriquecido) => Promise<void>;
}

const FavoritesContext = createContext<FavoritesContextType | null>(null);

/** Fonte única dos favoritos (o servidor é a verdade). Alterações são otimistas, com rollback em caso de falha. */
export function FavoritesProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  const [favoritos, setFavoritos] = useState<ImovelEnriquecido[]>([]);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const atualRef = useRef<ImovelEnriquecido[]>([]);
  atualRef.current = favoritos;

  useEffect(() => {
    if (!isAuthenticated) {
      setFavoritos([]);
      return;
    }
    let cancelado = false;
    setCarregando(true);
    listarFavoritos()
      .then((lista) => !cancelado && setFavoritos(lista))
      .catch(
        () =>
          !cancelado && setErro("Não foi possível carregar seus favoritos."),
      )
      .finally(() => !cancelado && setCarregando(false));
    return () => {
      cancelado = true;
    };
  }, [isAuthenticated]);

  const toggleFavorito = useCallback(async (imovel: ImovelEnriquecido) => {
    const id = imovel.numero_imovel_caixa;
    if (!id) return;
    setErro(null);
    const removendo = atualRef.current.some(
      (f) => f.numero_imovel_caixa === id,
    );
    setFavoritos((atual) =>
      removendo
        ? atual.filter((f) => f.numero_imovel_caixa !== id)
        : [imovel, ...atual],
    );
    try {
      await (removendo ? desfavoritar(id) : favoritar(id));
    } catch {
      // desfaz a alteração otimista
      setFavoritos((atual) =>
        removendo
          ? [imovel, ...atual.filter((f) => f.numero_imovel_caixa !== id)]
          : atual.filter((f) => f.numero_imovel_caixa !== id),
      );
      setErro(
        removendo
          ? "Não foi possível remover dos favoritos."
          : "Não foi possível salvar nos favoritos.",
      );
    }
  }, []);

  const ids = useMemo(
    () => new Set(favoritos.map((f) => f.numero_imovel_caixa)),
    [favoritos],
  );
  const isFavorito = useCallback(
    (id: string | null | undefined) => !!id && ids.has(id),
    [ids],
  );

  const valor = useMemo(
    () => ({ favoritos, carregando, erro, isFavorito, toggleFavorito }),
    [favoritos, carregando, erro, isFavorito, toggleFavorito],
  );
  return (
    <FavoritesContext.Provider value={valor}>
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites(): FavoritesContextType {
  const ctx = useContext(FavoritesContext);
  if (!ctx)
    throw new Error("useFavorites deve ser usado dentro de FavoritesProvider");
  return ctx;
}
