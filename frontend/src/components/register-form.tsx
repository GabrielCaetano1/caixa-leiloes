"use client";

import { useState } from "react";
import { AlertTriangle, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface RegisterFormProps {
  onRegister: (nome: string, email: string, senha: string) => Promise<void>;
}

export function RegisterForm({ onRegister }: RegisterFormProps) {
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
            className="w-full border border-input rounded-lg bg-card px-3 py-2 font-body text-sm transition-all focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:border-primary focus-visible:outline-none"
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
            className="w-full border border-input rounded-lg bg-card px-3 py-2 font-body text-sm transition-all focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:border-primary focus-visible:outline-none"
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
          className="w-full border border-input rounded-lg bg-card px-3 py-2 font-body text-sm transition-all focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:border-primary focus-visible:outline-none"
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
        <div className="relative">
          <Input
            id="reg-password"
            type={showSenha ? "text" : "password"}
            placeholder="Mínimo 6 caracteres"
            className="w-full border border-input rounded-lg bg-card pl-3 pr-12 py-2 font-body text-sm transition-all focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:border-primary focus-visible:outline-none"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            minLength={6}
            required
          />
          <div className="absolute right-1 top-1/2 -translate-y-1/2 flex items-center">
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
