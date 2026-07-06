"use client";

import { ArrowLeft, Edit3, Heart, LogOut, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { EditarPerfilModal } from "@/components/editar-perfil-modal";
import { Footer } from "@/components/footer";
import { PropertyCard } from "@/components/property-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UserAvatar } from "@/components/user-avatar";
import { useAuth } from "@/lib/auth-context";
import { useFavorites } from "@/lib/use-favorites";

export default function PerfilPage() {
  const { user, isAuthenticated, isLoading: authLoading, logout } = useAuth();
  const { favoritos, isFavorito, toggleFavorito } = useFavorites();
  const [editModalOpen, setEditModalOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push("/login");
    }
  }, [isAuthenticated, authLoading, router]);

  if (authLoading) return null;
  if (!isAuthenticated) return null;

  return (
    <div className="min-h-dvh bg-background font-body">
      <header className="sticky top-0 z-50 border-b border-outline-variant/30 bg-surface/80 backdrop-blur-xl saturate-180">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-12 py-2">
          <h1 className="font-heading text-2xl font-semibold tracking-tight text-primary">
            RC LEILÕES
          </h1>
          <UserAvatar name={user!.nome} size="sm" />
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-12 md:px-12">
        <button
          onClick={() => router.push("/")}
          className="mb-8 flex items-center gap-2 font-sans text-xs font-semibold uppercase tracking-wider text-outline hover:text-primary hover:cursor-pointer transition-colors"
        >
          <ArrowLeft className="size-4" />
          Voltar para Leilões
        </button>

        <div className="mb-10 flex items-center gap-6">
          <UserAvatar name={user!.nome} size="lg" />
          <div>
            <h2 className="font-heading text-2xl font-bold text-primary">
              {user!.nome}
            </h2>
            <p className="font-sans text-xs font-semibold uppercase tracking-wider text-outline">
              {user!.role === "admin" ? "Administrador" : "Usuário"}
            </p>
          </div>
        </div>

        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Informações da Conta</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4 text-sm mb-6">
              <div>
                <span className="font-sans text-xs font-semibold uppercase tracking-wider text-outline">
                  Email
                </span>
                <p className="mt-1 font-body text-on-surface">{user!.email}</p>
              </div>
              <div>
                <span className="font-sans text-xs font-semibold uppercase tracking-wider text-outline">
                  Membro desde
                </span>
                <p className="mt-1 font-body text-on-surface">
                  {new Intl.DateTimeFormat("pt-BR").format(
                    new Date(user!.criado_em),
                  )}
                </p>
              </div>
              <div>
                <span className="font-sans text-xs font-semibold uppercase tracking-wider text-outline">
                  Função
                </span>
                <p className="mt-1 font-body text-on-surface">
                  {user!.role === "admin" ? "Administrador" : "Usuário"}
                </p>
              </div>
              <div>
                <span className="font-sans text-xs font-semibold uppercase tracking-wider text-outline">
                  Status
                </span>
                <p className="mt-1 font-body text-green-600">Ativo</p>
              </div>
            </div>
            <div className="flex items-center gap-3 border-t border-outline-variant/20 pt-4">
              <EditarPerfilModal
                open={editModalOpen}
                onOpenChange={setEditModalOpen}
              />
              <Button
                variant="outline"
                size="sm"
                onClick={() => setEditModalOpen(true)}
                className="font-sans text-xs font-semibold uppercase tracking-wider"
              >
                <Edit3 className="size-4" />
                Editar
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={logout}
                className="font-sans text-xs font-semibold uppercase tracking-wider text-destructive hover:text-destructive"
              >
                <LogOut className="size-4" />
                Sair da Conta
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Heart className="size-5 text-error" />
              <CardTitle>Meus Favoritos</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            {favoritos.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <Search className="mb-3 size-10 text-muted-foreground/40" />
                <h3 className="font-heading text-lg font-semibold text-on-surface">
                  Nenhum favorito ainda
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Clique no coração nos cards de imóveis para favoritar
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-4 font-sans text-xs font-semibold uppercase tracking-wider"
                  onClick={() => router.push("/")}
                >
                  Explorar Imóveis
                </Button>
              </div>
            ) : (
              <>
                <span className="mb-4 block font-sans text-xs font-semibold uppercase tracking-wider text-outline">
                  {favoritos.length} imóvel
                  {favoritos.length !== 1 ? "is" : ""} favoritado
                  {favoritos.length !== 1 ? "s" : ""}
                </span>
                <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {favoritos.map((imovel, index) => (
                    <PropertyCard
                      key={`${imovel.numero_imovel_caixa}-${index}`}
                      imovel={imovel}
                      isFavorito={isFavorito}
                      toggleFavorito={toggleFavorito}
                    />
                  ))}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </main>

      <Footer variant="minimal" className="mt-12" />
    </div>
  );
}
