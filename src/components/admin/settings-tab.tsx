"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, MessageCircle, Save } from "lucide-react";

import {
  type AdminFeedbackTone,
  type AdminStoreSettings,
} from "@/components/admin/admin-types";
import { Button } from "@/components/ui/button";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

interface SettingsTabProps {
  settings: AdminStoreSettings;
  onRefresh: () => Promise<void>;
  onFeedback: (tone: AdminFeedbackTone, message: string) => void;
}

export function SettingsTab({
  settings,
  onRefresh,
  onFeedback,
}: SettingsTabProps) {
  const router = useRouter();
  const [storeName, setStoreName] = useState(settings.store_name);
  const [whatsappNumber, setWhatsappNumber] = useState(
    settings.whatsapp_number
  );
  const [welcomeMessage, setWelcomeMessage] = useState(
    settings.welcome_message
  );
  const [footerNote, setFooterNote] = useState(settings.footer_note);

  const [isSaving, setIsSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    setStoreName(settings.store_name);
    setWhatsappNumber(settings.whatsapp_number);
    setWelcomeMessage(settings.welcome_message);
    setFooterNote(settings.footer_note);
  }, [settings]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);
    setSavedNotice(false);

    const trimmedName = storeName.trim();
    const digitsOnly = whatsappNumber.replace(/\D/g, "");

    if (!trimmedName) {
      setErrorMessage("Informe o nome da loja.");
      return;
    }

    if (digitsOnly.length < 12 || digitsOnly.length > 15) {
      setErrorMessage(
        "Informe o WhatsApp apenas com dígitos no formato DDI + DDD + número (ex.: 5592999999999)."
      );
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setErrorMessage("Supabase não configurado.");
      return;
    }

    setIsSaving(true);
    try {
      const { error } = await supabase.from("store_settings").upsert(
        {
          id: 1,
          store_name: trimmedName,
          whatsapp_number: digitsOnly,
          welcome_message: welcomeMessage.trim(),
          footer_note: footerNote.trim(),
        },
        { onConflict: "id" }
      );

      if (error) {
        setErrorMessage(`Erro ao salvar configurações: ${error.message}`);
        onFeedback("error", `Erro ao salvar configurações: ${error.message}`);
        return;
      }

      setWhatsappNumber(digitsOnly);
      setSavedNotice(true);
      await onRefresh();
      router.refresh();
      onFeedback("success", "Configurações da loja salvas com sucesso!");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <h2 className="font-display text-lg font-bold text-brand-primary">
          Configurações da Loja
        </h2>
        <p className="text-xs text-brand-textMuted">
          Estes dados alimentam o cabeçalho, o rodapé e os botões de envio para
          o WhatsApp em toda a vitrine.
        </p>
      </div>

      <div className="poki-surface space-y-4 p-5 sm:p-6">
        {errorMessage && (
          <div
            role="alert"
            className="rounded-2xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-bold text-destructive"
          >
            {errorMessage}
          </div>
        )}

        {savedNotice && (
          <div
            role="status"
            className="flex items-center gap-2 rounded-2xl border border-brand-secondary/40 bg-brand-secondary/15 px-3.5 py-2.5 text-xs font-bold text-brand-secondaryDark"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Alterações salvas! A vitrine e o WhatsApp já estão atualizados.
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label
              htmlFor="settings-store-name"
              className="block font-display text-sm font-bold text-brand-text"
            >
              Nome da loja *
            </label>
            <input
              id="settings-store-name"
              type="text"
              required
              value={storeName}
              onChange={(event) => {
                setStoreName(event.target.value);
                setSavedNotice(false);
              }}
              placeholder="Poki 3D"
              className="h-11 w-full rounded-2xl border-2 border-brand-cream bg-background px-3.5 text-sm text-brand-text focus:border-brand-primary focus:bg-card focus:outline-none focus:ring-2 focus:ring-ring/40"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="settings-whatsapp"
              className="block font-display text-sm font-bold text-brand-text"
            >
              WhatsApp (apenas dígitos: DDI + DDD + número) *
            </label>
            <div className="relative">
              <MessageCircle
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-textMuted"
                aria-hidden="true"
              />
              <input
                id="settings-whatsapp"
                type="text"
                inputMode="numeric"
                required
                maxLength={15}
                value={whatsappNumber}
                onChange={(event) => {
                  const digitsOnly = event.target.value.replace(/\D/g, "");
                  setWhatsappNumber(digitsOnly);
                  setSavedNotice(false);
                }}
                placeholder="5592999999999"
                className="h-11 w-full rounded-2xl border-2 border-brand-cream bg-background pl-10 pr-3.5 font-mono text-sm text-brand-text focus:border-brand-primary focus:bg-card focus:outline-none focus:ring-2 focus:ring-ring/40"
              />
            </div>
            <p className="text-[11px] text-brand-textMuted">
              Link gerado:{" "}
              <code className="rounded bg-brand-cream/70 px-1.5 py-0.5 text-[10px] text-brand-primary">
                https://wa.me/{whatsappNumber || "5592999999999"}
              </code>
            </p>
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="settings-welcome"
            className="block font-display text-sm font-bold text-brand-text"
          >
            Mensagem de boas-vindas do WhatsApp
          </label>
          <textarea
            id="settings-welcome"
            rows={3}
            value={welcomeMessage}
            onChange={(event) => {
              setWelcomeMessage(event.target.value);
              setSavedNotice(false);
            }}
            placeholder="Olá, Poki 3D! Vim pelo catálogo e gostaria de fazer o seguinte pedido:"
            className="w-full resize-none rounded-2xl border-2 border-brand-cream bg-background px-3.5 py-2.5 text-sm text-brand-text focus:border-brand-primary focus:bg-card focus:outline-none focus:ring-2 focus:ring-ring/40"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="settings-footer"
            className="block font-display text-sm font-bold text-brand-text"
          >
            Nota institucional do rodapé
          </label>
          <textarea
            id="settings-footer"
            rows={3}
            value={footerNote}
            onChange={(event) => {
              setFooterNote(event.target.value);
              setSavedNotice(false);
            }}
            placeholder="Peças criativas em impressão 3D com escolha de cores, tamanhos e acabamentos personalizados..."
            className="w-full resize-none rounded-2xl border-2 border-brand-cream bg-background px-3.5 py-2.5 text-sm text-brand-text focus:border-brand-primary focus:bg-card focus:outline-none focus:ring-2 focus:ring-ring/40"
          />
        </div>

        <div className="flex justify-end pt-2">
          <Button
            type="submit"
            variant="cta"
            size="lg"
            disabled={isSaving}
            className="w-full rounded-full sm:w-auto"
          >
            {isSaving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Salvando...</span>
              </>
            ) : (
              <>
                <Save className="h-4 w-4" aria-hidden="true" />
                <span>Salvar Configurações</span>
              </>
            )}
          </Button>
        </div>
      </div>
    </form>
  );
}
