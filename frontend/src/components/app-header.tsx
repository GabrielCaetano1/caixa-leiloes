import { LogOut, Menu, UserRound } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";
import { UserAvatar } from "@/components/user-avatar";
import { UserMenu } from "@/components/user-menu";
import { useAuth } from "@/lib/auth-context";
import { cn } from "@/lib/utils";

const ITENS = [
  { para: "/", rotulo: "Imóveis", fim: true },
  { para: "/perfil", rotulo: "Minha conta", fim: false },
];

function NavDesktop() {
  return (
    <nav aria-label="Principal" className="hidden items-center gap-1 md:flex">
      {ITENS.map((item) => (
        <NavLink
          key={item.para}
          to={item.para}
          end={item.fim}
          className={({ isActive }) =>
            cn(
              "relative rounded-lg px-3.5 py-2 text-sm font-medium transition-colors",
              isActive
                ? "text-foreground"
                : "text-muted-foreground hover:text-foreground",
            )
          }
        >
          {({ isActive }) => (
            <>
              {item.rotulo}
              {isActive && (
                <motion.span
                  layoutId="nav-ativo"
                  className="absolute inset-x-3.5 -bottom-[13px] h-0.5 rounded-full bg-gold"
                  transition={{ type: "spring", stiffness: 500, damping: 38 }}
                />
              )}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}

function MenuMobile() {
  const [aberto, setAberto] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  if (!user) return null;

  const ir = (para: string) => {
    setAberto(false);
    navigate(para);
  };
  const sair = async () => {
    setAberto(false);
    await logout();
    navigate("/login");
  };

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        className="rounded-full"
        aria-label="Abrir menu"
        onClick={() => setAberto(true)}
      >
        <Menu className="size-5" aria-hidden="true" />
      </Button>
      <Sheet open={aberto} onOpenChange={setAberto} titulo="Menu">
        <div className="flex items-center gap-3 rounded-2xl bg-muted p-3">
          <UserAvatar name={user.nome} />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{user.nome}</p>
            <p className="truncate text-xs text-muted-foreground">
              {user.email}
            </p>
          </div>
        </div>
        <nav aria-label="Principal" className="flex flex-col gap-1">
          {ITENS.map((item) => (
            <button
              key={item.para}
              type="button"
              onClick={() => ir(item.para)}
              className="flex items-center gap-3 rounded-xl px-3 py-3 text-left text-base font-medium transition-colors hover:bg-muted"
            >
              <UserRound
                className="size-5 text-muted-foreground"
                aria-hidden="true"
              />
              {item.rotulo}
            </button>
          ))}
        </nav>
        <Button variant="outline" className="mt-auto h-11 gap-2" onClick={sair}>
          <LogOut className="size-4" aria-hidden="true" />
          Sair
        </Button>
      </Sheet>
    </>
  );
}

export function AppHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/95 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          aria-label="RC Leilões, página inicial"
          className="rounded-xl"
        >
          <Logo />
        </Link>
        <NavDesktop />
        <div className="flex items-center gap-1">
          <ThemeToggle />
          <div className="hidden md:block">
            <UserMenu />
          </div>
          <div className="md:hidden">
            <MenuMobile />
          </div>
        </div>
      </div>
    </header>
  );
}
