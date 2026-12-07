import { BadgeCheck, Scale, TrendingDown } from "lucide-react";
import { motion } from "motion/react";
import { Tabs } from "radix-ui";
import { useState } from "react";
import { Navigate } from "react-router";
import { AnimatedNumber } from "@/components/animated-number";
import { AuthForm } from "@/components/auth-form";
import { DecisaoBadge } from "@/components/decisao-badge";
import { Footer } from "@/components/footer";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { useAuth } from "@/lib/auth-context";
import { fadeUp, stagger } from "@/lib/motion";

const PONTOS = [
  {
    icone: TrendingDown,
    titulo: "Desconto real",
    texto: "Custos de ITBI, cartório e débitos somados ao lance.",
  },
  {
    icone: Scale,
    titulo: "Risco jurídico",
    texto: "Ocupação, matrícula e ações judiciais pesam no score.",
  },
  {
    icone: BadgeCheck,
    titulo: "Decisão clara",
    texto: "Comprar, analisar ou evitar — com os motivos à vista.",
  },
];

const GATILHO =
  "relative flex-1 rounded-lg px-4 py-2 text-sm font-medium text-muted-foreground transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50 data-[state=active]:text-foreground";

function CartaoAnalise() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24, rotate: -1 }}
      animate={{ opacity: 1, y: 0, rotate: -1 }}
      transition={{ delay: 0.4, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="w-full max-w-sm rounded-2xl border bg-card p-5 shadow-lift"
      aria-hidden="true"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs uppercase tracking-wider text-muted-foreground">
            Exemplo de análise
          </p>
          <p className="mt-1 font-heading text-lg font-semibold">
            Apartamento · São Paulo
          </p>
        </div>
        <DecisaoBadge decisao="COMPRAR" />
      </div>
      <div className="mt-5 grid grid-cols-2 gap-4">
        <div>
          <p className="text-xs text-muted-foreground">Score</p>
          <p className="font-heading text-3xl font-semibold tabular-nums">
            <AnimatedNumber value={72} />
          </p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Desconto</p>
          <p className="font-heading text-3xl font-semibold tabular-nums text-success">
            <AnimatedNumber value={38} format={(v) => `${Math.round(v)}%`} />
          </p>
        </div>
      </div>
      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-muted">
        <motion.div
          className="h-full rounded-full bg-gold"
          initial={{ width: 0 }}
          animate={{ width: "72%" }}
          transition={{ delay: 0.8, duration: 1, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
    </motion.div>
  );
}

export default function LoginPage() {
  const { login, register, isAuthenticated, isLoading } = useAuth();
  const [modo, setModo] = useState<"login" | "cadastro">("login");

  if (isAuthenticated && !isLoading) return <Navigate to="/" replace />;

  return (
    <div className="flex min-h-dvh flex-col bg-aurora">
      <header className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Logo />
        <ThemeToggle />
      </header>

      <main className="mx-auto flex w-full max-w-7xl flex-1 items-center px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid w-full items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">
          <motion.section
            variants={stagger(0.1)}
            initial="hidden"
            animate="show"
            className="hidden space-y-8 lg:block"
          >
            <motion.h1
              variants={fadeUp}
              className="max-w-xl font-heading text-5xl font-semibold leading-[1.1] tracking-tight"
            >
              Compre imóveis da Caixa{" "}
              <span className="text-gold">com os números na mão.</span>
            </motion.h1>
            <motion.p
              variants={fadeUp}
              className="max-w-lg text-lg text-muted-foreground"
            >
              Análise de due diligence para leilões e vendas diretas: custos,
              risco e uma decisão objetiva antes do lance.
            </motion.p>
            <motion.ul variants={fadeUp} className="space-y-4">
              {PONTOS.map(({ icone: Icone, titulo, texto }) => (
                <li key={titulo} className="flex gap-3">
                  <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icone className="size-4.5" aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold">
                      {titulo}
                    </span>
                    <span className="block text-sm text-muted-foreground">
                      {texto}
                    </span>
                  </span>
                </li>
              ))}
            </motion.ul>
            <CartaoAnalise />
          </motion.section>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto w-full max-w-md rounded-3xl border bg-card/90 p-6 shadow-lift backdrop-blur sm:p-8"
          >
            <h1 className="mb-1 font-heading text-2xl font-semibold lg:hidden">
              RC Leilões
            </h1>
            <Tabs.Root
              value={modo}
              onValueChange={(v) => setModo(v as "login" | "cadastro")}
            >
              <Tabs.List
                aria-label="Acesso"
                className="mb-6 flex rounded-xl bg-muted p-1"
              >
                {(["login", "cadastro"] as const).map((m) => (
                  <Tabs.Trigger key={m} value={m} className={GATILHO}>
                    {modo === m && (
                      <motion.span
                        layoutId="auth-aba"
                        className="absolute inset-0 rounded-lg bg-card shadow-soft"
                        transition={{
                          type: "spring",
                          stiffness: 500,
                          damping: 38,
                        }}
                      />
                    )}
                    <span className="relative">
                      {m === "login" ? "Entrar" : "Criar conta"}
                    </span>
                  </Tabs.Trigger>
                ))}
              </Tabs.List>
              <p className="mb-5 text-sm text-muted-foreground">
                {modo === "login"
                  ? "Bem-vindo de volta. Acesse sua conta."
                  : "Leva menos de um minuto."}
              </p>
              <Tabs.Content value={modo} className="outline-none">
                <AuthForm
                  key={modo}
                  modo={modo}
                  onLogin={login}
                  onRegister={register}
                />
              </Tabs.Content>
            </Tabs.Root>
          </motion.div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
