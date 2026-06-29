"use client";

import { Check, Eye, EyeOff, Save } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/lib/auth-context";

interface EditarPerfilModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function EditarPerfilModal({ open, onOpenChange }: EditarPerfilModalProps) {
  const { user, updateProfile } = useAuth();

  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [showSenha, setShowSenha] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");

  useEffect(() => {
    if (user) {
      setNome(user.nome);
      setEmail(user.email);
    }
    setSenha("");
    setErro("");
    setSucesso("");
  }, [user, open]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro("");
    setSucesso("");
    setSalvando(true);
    try {
      const data: Record<string, string> = {};
      if (nome !== user?.nome) data.nome = nome;
      if (email !== user?.email) data.email = email;
      if (senha) data.senha = senha;
      if (Object.keys(data).length === 0) {
        setSucesso("Nenhuma alteração para salvar");
        return;
      }
      await updateProfile(data);
      setSenha("");
      setSucesso("Perfil atualizado com sucesso");
      setTimeout(() => onOpenChange(false), 1200);
    } catch (err) {
      setErro(err instanceof Error ? err.message : "Erro ao atualizar perfil");
    } finally {
      setSalvando(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Editar Perfil</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSave} className="space-y-5">
          <div>
            <label className="font-sans mb-1.5 block text-xs font-semibold uppercase tracking-wider text-outline">
              Nome
            </label>
            <Input value={nome} onChange={(e) => setNome(e.target.value)} />
          </div>

          <div>
            <label className="font-sans mb-1.5 block text-xs font-semibold uppercase tracking-wider text-outline">
              Email
            </label>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div>
            <label className="font-sans mb-1.5 block text-xs font-semibold uppercase tracking-wider text-outline">
              Nova Senha
            </label>
            <div className="relative">
              <Input
                type={showSenha ? "text" : "password"}
                placeholder="Deixe em branco para manter a atual"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowSenha(!showSenha)}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-outline hover:text-primary transition-colors"
              >
                {showSenha ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            </div>
          </div>

          {erro && (
            <div className="flex items-center gap-2 rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {erro}
            </div>
          )}

          {sucesso && (
            <div className="flex items-center gap-2 rounded-md bg-green-50 px-3 py-2 text-sm text-green-700">
              <Check className="size-4 shrink-0" />
              {sucesso}
            </div>
          )}

          <Button type="submit" disabled={salvando} className="w-full">
            <Save className="size-4" />
            {salvando ? "Salvando..." : "Salvar Alterações"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export { EditarPerfilModal };
