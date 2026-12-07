import { AlertTriangle, Loader2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { type FormEvent, useState } from "react";
import { Field } from "@/components/field";
import { Button } from "@/components/ui/button";

type Modo = "login" | "cadastro";

interface AuthFormProps {
  modo: Modo;
  onLogin: (email: string, senha: string) => Promise<void>;
  onRegister: (nome: string, email: string, senha: string) => Promise<void>;
}

export function AuthForm({ modo, onLogin, onRegister }: AuthFormProps) {
  const cadastro = modo === "cadastro";
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    if (enviando) return;
    setErro("");
    setEnviando(true);
    try {
      if (cadastro) await onRegister(nome.trim(), email.trim(), senha);
      else await onLogin(email.trim(), senha);
    } catch (err) {
      setErro(
        err instanceof Error
          ? err.message
          : "Não foi possível concluir. Tente novamente.",
      );
    } finally {
      setEnviando(false);
    }
  };

  return (
    <form onSubmit={enviar} className="space-y-5" noValidate={false}>
      {cadastro && (
        <Field
          rotulo="Nome completo"
          autoComplete="name"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          maxLength={100}
          required
        />
      )}
      <Field
        rotulo="E-mail"
        type="email"
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />
      <Field
        rotulo="Senha"
        type="password"
        autoComplete={cadastro ? "new-password" : "current-password"}
        value={senha}
        onChange={(e) => setSenha(e.target.value)}
        ajuda={cadastro ? "Mínimo de 6 caracteres." : undefined}
        minLength={cadastro ? 6 : undefined}
        required
      />

      <AnimatePresence initial={false}>
        {erro && (
          <motion.div
            role="alert"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <p className="flex items-start gap-2 rounded-xl bg-danger-soft px-3.5 py-2.5 text-sm text-danger">
              <AlertTriangle
                className="mt-0.5 size-4 shrink-0"
                aria-hidden="true"
              />
              {erro}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <Button
        type="submit"
        size="lg"
        disabled={enviando}
        className="h-12 w-full rounded-xl text-base shadow-soft"
      >
        {enviando && (
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
        )}
        {enviando
          ? cadastro
            ? "Criando conta…"
            : "Entrando…"
          : cadastro
            ? "Criar conta"
            : "Entrar"}
      </Button>
    </form>
  );
}
