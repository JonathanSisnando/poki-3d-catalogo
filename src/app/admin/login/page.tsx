"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

function translateAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes("invalid login credentials")) {
    return "E-mail ou senha incorretos. Verifique seus dados e tente novamente.";
  }
  if (lower.includes("email not confirmed")) {
    return "Seu e-mail ainda não foi confirmado no Supabase Auth.";
  }
  if (lower.includes("too many requests")) {
    return "Muitas tentativas seguidas. Aguarde alguns instantes e tente novamente.";
  }
  if (lower.includes("invalid email")) {
    return "Informe um endereço de e-mail válido.";
  }
  return "Não foi possível entrar agora. Verifique suas credenciais e a conexão com o Supabase.";
}

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setErrorMessage("Preencha o e-mail e a senha para acessar o painel.");
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setErrorMessage(
        "Variáveis NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY não configuradas no .env.local."
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      });

      if (error) {
        setErrorMessage(translateAuthError(error.message));
        return;
      }

      router.replace("/admin");
      router.refresh();
    } catch {
      setErrorMessage(
        "Erro inesperado ao conectar com o serviço de autenticação."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-background px-4 py-8">
      <div className="w-full max-w-md space-y-5">
        {/* Identidade Poki 3D */}
        <div className="flex flex-col items-center text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-3xl border-2 border-brand-cream bg-card p-2 shadow-poki-card">
            <Image
              src="/images/logo-poki3d.png"
              alt="Logo Poki 3D"
              width={72}
              height={72}
              priority
              className="h-full w-full object-contain"
            />
          </div>
          <h1 className="mt-4 font-display text-2xl font-bold text-brand-primary sm:text-3xl">
            Painel <span className="text-brand-cta">Poki 3D</span>
          </h1>
          <p className="mt-1 text-sm text-brand-textMuted">
            Entre com sua conta administrativa para gerenciar o catálogo.
          </p>
        </div>

        {/* Cartão de Login */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="poki-surface space-y-4 p-6 sm:p-7"
        >
          {errorMessage && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-2xl border border-destructive/30 bg-destructive/10 px-3.5 py-3 text-xs font-semibold text-destructive"
            >
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              <span>{errorMessage}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor="admin-email"
              className="block font-display text-sm font-bold text-brand-text"
            >
              E-mail
            </label>
            <div className="relative">
              <Mail
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-textMuted"
                aria-hidden="true"
              />
              <input
                id="admin-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="admin@poki3d.com.br"
                disabled={isSubmitting}
                className="h-11 w-full rounded-2xl border-2 border-brand-cream bg-background pl-10 pr-3.5 text-sm text-brand-text placeholder:text-brand-textMuted/65 focus:border-brand-primary focus:bg-card focus:outline-none focus:ring-2 focus:ring-ring/40 disabled:opacity-60"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="admin-password"
              className="block font-display text-sm font-bold text-brand-text"
            >
              Senha
            </label>
            <div className="relative">
              <Lock
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-textMuted"
                aria-hidden="true"
              />
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="••••••••"
                disabled={isSubmitting}
                className="h-11 w-full rounded-2xl border-2 border-brand-cream bg-background pl-10 pr-11 text-sm text-brand-text placeholder:text-brand-textMuted/65 focus:border-brand-primary focus:bg-card focus:outline-none focus:ring-2 focus:ring-ring/40 disabled:opacity-60"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                className="absolute right-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-brand-textMuted transition hover:bg-brand-cream hover:text-brand-primary"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <Button
            type="submit"
            variant="cta"
            size="lg"
            disabled={isSubmitting}
            className="mt-2 h-12 w-full rounded-full text-base font-bold"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Entrando...</span>
              </>
            ) : (
              <span>Entrar no Painel</span>
            )}
          </Button>
        </form>

        <div className="text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold text-brand-textMuted transition hover:bg-brand-cream/70 hover:text-brand-primary"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Voltar para a vitrine</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
