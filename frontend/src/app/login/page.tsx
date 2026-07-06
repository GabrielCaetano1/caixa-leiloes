"use client";

import { AlertTriangle, Building, Eye, EyeOff } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/lib/auth-context";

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
      <div className="fixed inset-0 z-0 bg-gradient-to-br from-[#fff8f1] via-[#ffe08b]/20 to-[#f5eddf] opacity-60" />
      <div className="fixed inset-0 z-0 bg-surface-dim opacity-30" />

      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-8 md:px-12">
        <div className="flex w-full max-w-[1100px] items-center gap-12">
          <div className="hidden lg:flex lg:flex-col lg:gap-8">
            <div className="space-y-4">
              <h1 className="font-heading text-5xl font-bold tracking-tight text-primary lg:text-6xl">
                CAIXA IMÓVEIS
              </h1>
              <p className="font-heading max-w-md text-2xl font-semibold text-on-surface-variant">
                Acesse o Futuro do seu Patrimônio
              </p>
            </div>
            <div className="relative aspect-square w-full max-w-md overflow-hidden rounded-xl shadow-[0px_40px_80px_rgba(116,91,0,0.1)]">
              <img
                className="h-full w-full object-cover"
                alt="Villa de luxo"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuDYfzpZal53xbqN1d7zTKX2zkONhHt_1V4wPQXrKZafs15nsR8FIle5xCzugqFaTFRLzo8MpAUxELB5MUk-hLF_s5TwpBiMap5_6K1PQrFZu4VM0jvyZXjEaA_cMWI_7oZ7PbVVRH1bspQ--2VQI210jZydBq0YIY4_sNGrZgKZNkEb7fFrgCMji0SixVyySk-rrkTk6JaLZqIi-c4ms2_fqacx0Eu6vtXuwJg7kotzBmI-K4uHqhNWtzyFpyAK7DpBq6U22oyylFxS"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-primary/30 to-transparent" />
            </div>
          </div>

          <div className="flex w-full justify-center lg:justify-end">
            <div className="w-full max-w-[480px] rounded-xl border border-white/40 bg-[rgba(251,243,229,0.7)] p-8 shadow-[0px_20px_40px_rgba(0,0,0,0.08)] backdrop-blur-[20px] md:p-12">
              <div className="mb-6 lg:hidden">
                <h2 className="font-heading text-3xl font-bold text-primary">
                  CAIXA IMÓVEIS
                </h2>
              </div>

              <Tabs defaultValue="login" className="w-full">
                <TabsList className="mb-8 w-full bg-transparent" variant="line">
                  <TabsTrigger
                    value="login"
                    className="flex-1 font-sans text-xs font-semibold uppercase tracking-[0.05em] data-[state=active]:text-primary after:bg-primary"
                  >
                    <Building className="size-3.5" />
                    Entrar
                  </TabsTrigger>
                  <TabsTrigger
                    value="register"
                    className="flex-1 font-sans text-xs font-semibold uppercase tracking-[0.05em] data-[state=active]:text-primary after:bg-primary"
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
                  className="font-sans text-xs font-semibold uppercase tracking-[0.05em] text-outline hover:text-primary transition-colors"
                >
                  Ajuda
                </a>
                <span className="text-outline-variant">•</span>
                <a
                  href="#"
                  className="font-sans text-xs font-semibold uppercase tracking-[0.05em] text-outline hover:text-primary transition-colors"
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

function LoginForm({
  onLogin,
}: {
  onLogin: (email: string, senha: string) => Promise<void>;
}) {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [showSenha, setShowSenha] = useState(false);
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro("");
    setCarregando(true);
    try {
      await onLogin(email, senha);
    } catch (err) {
      setErro(err instanceof Error ? err.message : "Erro ao fazer login");
    } finally {
      setCarregando(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label
          htmlFor="email"
          className="font-sans mb-1.5 block text-xs font-semibold uppercase tracking-[0.05em] text-outline"
        >
          E-MAIL INSTITUCIONAL
        </label>
        <Input
          id="email"
          type="email"
          placeholder="seu@email.com.br"
          className="border-0 border-b border-input rounded-none bg-transparent px-0 font-body text-base focus-visible:border-b-2 focus-visible:border-primary focus-visible:ring-0"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>

      <div>
        <label
          htmlFor="password"
          className="font-sans mb-1.5 block text-xs font-semibold uppercase tracking-[0.05em] text-outline"
        >
          SENHA
        </label>
        <div className="relative">
          <Input
            id="password"
            type={showSenha ? "text" : "password"}
            placeholder="••••••••"
            className="border-0 border-b border-input rounded-none bg-transparent px-0 pr-16 font-body text-base focus-visible:border-b-2 focus-visible:border-primary focus-visible:ring-0"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            required
          />
          <div className="absolute right-0 bottom-0 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowSenha(!showSenha)}
              className="p-2 text-primary hover:text-primary/80 transition-colors"
              tabIndex={-1}
            >
              {showSenha ? (
                <EyeOff className="size-4" />
              ) : (
                <Eye className="size-4" />
              )}
            </button>
          </div>
        </div>
        <div className="mt-1 flex justify-end">
          <button
            type="button"
            className="font-sans text-[10px] font-bold uppercase tracking-[0.05em] text-primary hover:underline"
            tabIndex={-1}
          >
            Esqueci minha senha
          </button>
        </div>
      </div>

      {erro && (
        <div className="flex items-center gap-2 rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          <AlertTriangle className="size-4 shrink-0" />
          {erro}
        </div>
      )}

      <Button
        type="submit"
        disabled={carregando}
        className="w-full rounded-xl py-6 font-sans text-sm font-semibold uppercase tracking-[0.05em] shadow-lg"
      >
        {carregando ? "Entrando..." : "Acessar Plataforma"}
      </Button>
    </form>
  );
}

function RegisterForm({
  onRegister,
}: {
  onRegister: (nome: string, email: string, senha: string) => Promise<void>;
}) {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [showSenha, setShowSenha] = useState(false);
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro("");
    setCarregando(true);
    try {
      await onRegister(nome, email, senha);
    } catch (err) {
      setErro(err instanceof Error ? err.message : "Erro ao cadastrar");
    } finally {
      setCarregando(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="first-name"
            className="font-sans mb-1.5 block text-xs font-semibold uppercase tracking-[0.05em] text-outline"
          >
            NOME
          </label>
          <Input
            id="first-name"
            type="text"
            placeholder="João"
            className="border-0 border-b border-input rounded-none bg-transparent px-0 font-body text-base focus-visible:border-b-2 focus-visible:border-primary focus-visible:ring-0"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            required
          />
        </div>
        <div>
          <label
            htmlFor="last-name"
            className="font-sans mb-1.5 block text-xs font-semibold uppercase tracking-[0.05em] text-outline"
          >
            SOBRENOME
          </label>
          <Input
            id="last-name"
            type="text"
            placeholder="Silva"
            className="border-0 border-b border-input rounded-none bg-transparent px-0 font-body text-base focus-visible:border-b-2 focus-visible:border-primary focus-visible:ring-0"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="reg-email"
          className="font-sans mb-1.5 block text-xs font-semibold uppercase tracking-[0.05em] text-outline"
        >
          E-MAIL
        </label>
        <Input
          id="reg-email"
          type="email"
          placeholder="joao.silva@exemplo.com"
          className="border-0 border-b border-input rounded-none bg-transparent px-0 font-body text-base focus-visible:border-b-2 focus-visible:border-primary focus-visible:ring-0"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>

      <div>
        <label
          htmlFor="reg-password"
          className="font-sans mb-1.5 block text-xs font-semibold uppercase tracking-[0.05em] text-outline"
        >
          SENHA
        </label>
        <Input
          id="reg-password"
          type={showSenha ? "text" : "password"}
          placeholder="Mínimo 6 caracteres"
          className="border-0 border-b border-input rounded-none bg-transparent px-0 pr-10 font-body text-base focus-visible:border-b-2 focus-visible:border-primary focus-visible:ring-0"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
          minLength={6}
          required
        />
      </div>

      {erro && (
        <div className="flex items-center gap-2 rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          <AlertTriangle className="size-4 shrink-0" />
          {erro}
        </div>
      )}

      <Button
        type="submit"
        disabled={carregando}
        className="w-full rounded-xl py-6 font-sans text-sm font-semibold uppercase tracking-[0.05em] shadow-lg"
      >
        {carregando ? "Cadastrando..." : "Criar Conta Exclusiva"}
      </Button>
    </form>
  );
}
