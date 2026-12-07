import { Check, Loader2 } from "lucide-react";
import { Dialog } from "radix-ui";
import { type FormEvent, useEffect, useState } from "react";
import { Field } from "@/components/field";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth-context";

interface EditarPerfilModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EditarPerfilModal({
  open,
  onOpenChange,
}: EditarPerfilModalProps) {
  const { user, updateProfile } = useAuth();
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");

  useEffect(() => {
    if (!open) return;
    setNome(user?.nome ?? "");
    setEmail(user?.email ?? "");
    setSenha("");
    setErro("");
    setSucesso("");
  }, [open, user]);

  const salvar = async (e: FormEvent) => {
    e.preventDefault();
    setErro("");
    setSucesso("");
    const dados: Record<string, string> = {};
    if (nome.trim() !== user?.nome) dados.nome = nome.trim();
    if (email.trim() !== user?.email) dados.email = email.trim();
    if (senha) dados.senha = senha;
    if (Object.keys(dados).length === 0) {
      setSucesso("Nenhuma alteração para salvar.");
      return;
    }
    setSalvando(true);
    try {
      await updateProfile(dados);
      setSenha("");
      setSucesso("Perfil atualizado.");
    } catch (err) {
      setErro(
        err instanceof Error
          ? err.message
          : "Não foi possível atualizar o perfil.",
      );
    } finally {
      setSalvando(false);
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-foreground/40 backdrop-blur-sm data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed left-1/2 top-1/2 z-50 w-[min(28rem,calc(100%-2rem))] -translate-x-1/2 -translate-y-1/2 rounded-3xl border bg-background p-6 shadow-lift outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0"
        >
          <Dialog.Title className="mb-5 font-heading text-2xl font-semibold">
            Editar perfil
          </Dialog.Title>
          <form onSubmit={salvar} className="space-y-4">
            <Field
              rotulo="Nome"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              maxLength={100}
              required
              autoComplete="name"
            />
            <Field
              rotulo="E-mail"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
            <Field
              rotulo="Nova senha"
              type="password"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              ajuda="Deixe em branco para manter a atual."
              minLength={6}
              autoComplete="new-password"
            />
            <div aria-live="polite">
              {erro && (
                <p
                  role="alert"
                  className="rounded-xl bg-danger-soft px-3.5 py-2.5 text-sm text-danger"
                >
                  {erro}
                </p>
              )}
              {sucesso && (
                <p className="flex items-center gap-2 rounded-xl bg-success-soft px-3.5 py-2.5 text-sm text-success">
                  <Check className="size-4" aria-hidden="true" />
                  {sucesso}
                </p>
              )}
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <Dialog.Close asChild>
                <Button
                  type="button"
                  variant="ghost"
                  className="h-10 rounded-xl"
                >
                  Fechar
                </Button>
              </Dialog.Close>
              <Button
                type="submit"
                disabled={salvando}
                className="h-10 rounded-xl"
              >
                {salvando && (
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                )}
                Salvar
              </Button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
