"use client";

import { Building } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Footer } from "@/components/footer";
import { LoginCardSwap } from "@/components/login-card-swap";
import { LoginForm } from "@/components/login-form";
import { RegisterForm } from "@/components/register-form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/lib/auth-context";
import { ThemeToggle } from "@/components/theme-toggle";

export default function LoginPage() {
  const { login, register, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isAuthenticated && !isLoading) {
      router.push("/");
    }
  }, [isAuthenticated, isLoading, router]);

  if (isAuthenticated) return null;

  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-background font-body">
      <div className="absolute right-6 top-6 z-50">
        <ThemeToggle />
      </div>
      <div className="fixed inset-0 z-0 bg-linear-to-br from-[#fff8f1] via-[#ffe08b]/20 to-[#f5eddf] dark:from-[#18120b] dark:via-[#d9ab36]/5 dark:to-[#1f1810] opacity-60" />
      <div className="fixed inset-0 z-0 bg-surface-dim dark:bg-black/10 opacity-30" />

      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-8 md:px-12">
        <div className="flex w-full max-w-275 items-center gap-12">
          <div className="hidden lg:flex lg:flex-col lg:gap-8">
            <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-1800 ease-out">
              <h1 className="font-heading text-5xl font-bold tracking-tight text-primary lg:text-6xl">
                RC Leilões
              </h1>
              <p className="font-heading max-w-md text-2xl font-semibold text-on-surface-variant">
                Acesse o Futuro do seu Patrimônio
              </p>
            </div>
            <LoginCardSwap />
          </div>

          <div className="flex w-full justify-center lg:justify-end">
            <div className="relative z-40 w-full max-w-120 rounded-xl border border-white/40 dark:border-white/10 bg-[rgba(251,243,229,0.7)] dark:bg-[rgba(34,27,18,0.75)] p-8 shadow-[0px_35px_70px_rgba(0,0,0,0.15)] dark:shadow-[0px_35px_70px_rgba(0,0,0,0.45)] backdrop-blur-[20px] md:p-12">
              <div className="mb-6 lg:hidden">
                <h2 className="font-heading text-3xl font-bold text-primary">
                  RC Leilões
                </h2>
              </div>

              <Tabs defaultValue="login" className="w-full">
                <TabsList className="mb-8 w-full bg-transparent" variant="line">
                  <TabsTrigger
                    value="login"
                    className="flex-1 font-sans text-xs font-semibold uppercase tracking-wider data-[state=active]:text-primary after:bg-primary"
                  >
                    <Building className="size-3.5" />
                    Entrar
                  </TabsTrigger>
                  <TabsTrigger
                    value="register"
                    className="flex-1 font-sans text-xs font-semibold uppercase tracking-wider data-[state=active]:text-primary after:bg-primary"
                  >
                    <Building className="size-3.5" />
                    Cadastrar
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="login">
                  <LoginForm onLogin={login} />
                </TabsContent>

                <TabsContent value="register">
                  <RegisterForm onRegister={register} />
                </TabsContent>
              </Tabs>

              <div className="mt-8 flex justify-center gap-6 opacity-70">
                <a
                  href="#"
                  className="font-sans text-xs font-semibold uppercase tracking-wider text-outline hover:text-primary transition-colors"
                >
                  Ajuda
                </a>
                <span className="text-outline-variant">•</span>
                <a
                  href="#"
                  className="font-sans text-xs font-semibold uppercase tracking-wider text-outline hover:text-primary transition-colors"
                >
                  Segurança
                </a>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer variant="minimal" />
    </div>
  );
}
