import { Edit3, Heart, LogOut } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { AppHeader } from "@/components/app-header";
import { EditarPerfilModal } from "@/components/editar-perfil-modal";
import { Footer } from "@/components/footer";
import { PropertyGrid } from "@/components/property-grid";
import { PropertyModal } from "@/components/property-modal";
import { RequireAuth } from "@/components/require-auth";
import { SectionTitle } from "@/components/section-title";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { UserAvatar } from "@/components/user-avatar";
import { useAuth } from "@/lib/auth-context";
import type { ImovelEnriquecido } from "@/lib/types";
import { useFavorites } from "@/lib/use-favorites";

function Dado({
  rotulo,
  children,
}: {
  rotulo: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
        {rotulo}
      </dt>
      <dd className="mt-1 text-sm">{children}</dd>
    </div>
  );
}

function PerfilConteudo() {
  const { user, logout } = useAuth();
  const { favoritos, carregando, erro, isFavorito, toggleFavorito } =
    useFavorites();
  const [editando, setEditando] = useState(false);
  const [selecionado, setSelecionado] = useState<ImovelEnriquecido | null>(
    null,
  );
  const navigate = useNavigate();
  if (!user) return null;

  const sair = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <div className="flex min-h-dvh flex-col">
      <AppHeader />
      <main className="mx-auto w-full max-w-7xl flex-1 space-y-10 px-4 py-8 sm:px-6 lg:px-8">
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="rounded-3xl border bg-card p-6 shadow-soft sm:p-8"
        >
          <div className="flex flex-wrap items-center gap-5">
            <UserAvatar name={user.nome} size="lg" />
            <div className="min-w-0 flex-1">
              <h1 className="truncate font-heading text-3xl font-semibold">
                {user.nome}
              </h1>
              <p className="truncate text-muted-foreground">{user.email}</p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                className="h-10 gap-2 rounded-xl"
                onClick={() => setEditando(true)}
              >
                <Edit3 className="size-4" aria-hidden="true" />
                Editar
              </Button>
              <Button
                variant="ghost"
                className="h-10 gap-2 rounded-xl text-danger hover:text-danger"
                onClick={sair}
              >
                <LogOut className="size-4" aria-hidden="true" />
                Sair
              </Button>
            </div>
          </div>
          <dl className="mt-6 grid grid-cols-2 gap-4 border-t pt-6 sm:grid-cols-3">
            <Dado rotulo="Função">
              {user.role === "admin" ? "Administrador" : "Usuário"}
            </Dado>
            <Dado rotulo="Membro desde">
              {new Intl.DateTimeFormat("pt-BR").format(
                new Date(user.criado_em),
              )}
            </Dado>
            <Dado rotulo="Status">
              <span className={user.ativo ? "text-success" : "text-danger"}>
                {user.ativo ? "Ativo" : "Desativado"}
              </span>
            </Dado>
          </dl>
        </motion.section>

        <section aria-labelledby="favoritos-titulo">
          <SectionTitle
            como="h2"
            eyebrow="Salvos"
            titulo={<span id="favoritos-titulo">Meus favoritos</span>}
            descricao={
              favoritos.length
                ? `${favoritos.length} imóve${favoritos.length === 1 ? "l salvo" : "is salvos"}.`
                : undefined
            }
            className="mb-6"
          />
          {erro && (
            <p
              role="alert"
              className="mb-4 rounded-xl bg-danger-soft px-4 py-2.5 text-sm text-danger"
            >
              {erro}
            </p>
          )}
          {carregando ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} className="h-72 rounded-2xl" />
              ))}
            </div>
          ) : favoritos.length === 0 ? (
            <div className="flex flex-col items-center rounded-3xl border border-dashed px-6 py-16 text-center">
              <span
                className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground"
                aria-hidden="true"
              >
                <Heart className="size-7" />
              </span>
              <h3 className="font-heading text-2xl font-semibold">
                Nenhum favorito ainda
              </h3>
              <p className="mt-2 max-w-md text-muted-foreground">
                Toque no coração de um imóvel para guardá-lo aqui.
              </p>
              <Button asChild className="mt-6 rounded-xl">
                <Link to="/">Explorar imóveis</Link>
              </Button>
            </div>
          ) : (
            <PropertyGrid
              chave={String(favoritos.length === 0)}
              imoveis={favoritos}
              isFavorito={isFavorito}
              onAbrir={setSelecionado}
              onToggleFavorito={toggleFavorito}
            />
          )}
        </section>
      </main>
      <Footer />

      <EditarPerfilModal open={editando} onOpenChange={setEditando} />
      {selecionado && (
        <PropertyModal
          imovel={selecionado}
          open
          onOpenChange={(a) => !a && setSelecionado(null)}
        />
      )}
    </div>
  );
}

export default function PerfilPage() {
  return (
    <RequireAuth>
      <PerfilConteudo />
    </RequireAuth>
  );
}
