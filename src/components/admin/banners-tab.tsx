"use client";

import { useState } from "react";
import Image from "next/image";
import { Image as ImageIcon, Loader2, Pencil, Plus, Trash2, X } from "lucide-react";

import {
  type AdminBanner,
  type AdminFeedbackTone,
} from "@/components/admin/admin-types";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { ImageUploadField } from "@/components/admin/image-upload-field";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

interface BannersTabProps {
  banners: AdminBanner[];
  onRefresh: () => Promise<void>;
  onFeedback: (tone: AdminFeedbackTone, message: string) => void;
}

interface BannerFormState {
  id: string | null;
  title: string;
  image_url: string;
  display_order: string;
  active: boolean;
}

export function BannersTab({
  banners,
  onRefresh,
  onFeedback,
}: BannersTabProps) {
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [deletingBanner, setDeletingBanner] = useState<AdminBanner | null>(
    null
  );
  const [isDeleting, setIsDeleting] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [form, setForm] = useState<BannerFormState>({
    id: null,
    title: "",
    image_url: "",
    display_order: "0",
    active: true,
  });

  const openCreateModal = () => {
    const nextOrder =
      banners.length > 0
        ? Math.max(...banners.map((b) => b.display_order)) + 1
        : 1;
    setForm({
      id: null,
      title: "",
      image_url: "",
      display_order: String(nextOrder),
      active: true,
    });
    setFormError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (banner: AdminBanner) => {
    setForm({
      id: banner.id,
      title: banner.title,
      image_url: banner.image_url ?? "",
      display_order: String(banner.display_order),
      active: banner.active,
    });
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleToggleActive = async (
    banner: AdminBanner,
    nextActive: boolean
  ) => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    setTogglingId(banner.id);
    try {
      const { error } = await supabase
        .from("banners")
        .update({ active: nextActive })
        .eq("id", banner.id);

      if (error) {
        onFeedback("error", `Erro ao atualizar banner: ${error.message}`);
        return;
      }

      await onRefresh();
      onFeedback(
        "success",
        nextActive
          ? `Banner "${banner.title}" ativado na vitrine.`
          : `Banner "${banner.title}" ocultado da vitrine.`
      );
    } finally {
      setTogglingId(null);
    }
  };

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const trimmedTitle = form.title.trim();
    if (!trimmedTitle) {
      setFormError("Informe um título para o banner.");
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setFormError("Supabase não configurado.");
      return;
    }

    const payload = {
      title: trimmedTitle,
      image_url: form.image_url.trim() || null,
      display_order: Math.max(0, parseInt(form.display_order, 10) || 0),
      active: form.active,
    };

    setIsSaving(true);
    try {
      const { error } = form.id
        ? await supabase.from("banners").update(payload).eq("id", form.id)
        : await supabase.from("banners").insert(payload);

      if (error) {
        setFormError(`Erro ao salvar banner: ${error.message}`);
        return;
      }

      setIsModalOpen(false);
      await onRefresh();
      onFeedback(
        "success",
        form.id
          ? "Banner atualizado com sucesso!"
          : "Banner cadastrado com sucesso!"
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingBanner) return;
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    setIsDeleting(true);
    try {
      const { error } = await supabase
        .from("banners")
        .delete()
        .eq("id", deletingBanner.id);

      if (error) {
        onFeedback("error", `Erro ao excluir banner: ${error.message}`);
        return;
      }

      const title = deletingBanner.title;
      setDeletingBanner(null);
      await onRefresh();
      onFeedback("success", `Banner "${title}" excluído.`);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-lg font-bold text-brand-primary">
            Banners Promocionais
          </h2>
          <p className="text-xs text-brand-textMuted">
            Gerencie o carrossel do topo da página inicial com imagens no bucket{" "}
            <code className="rounded bg-brand-cream px-1 py-0.5 text-[11px]">
              catalog-images
            </code>
            .
          </p>
        </div>

        <Button
          type="button"
          variant="cta"
          onClick={openCreateModal}
          className="h-11 w-full rounded-2xl sm:w-auto"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Novo Banner</span>
        </Button>
      </div>

      {banners.length === 0 ? (
        <div className="poki-surface flex flex-col items-center gap-3 px-6 py-10 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-cream text-brand-primary/70">
            <ImageIcon className="h-7 w-7" aria-hidden="true" />
          </div>
          <p className="font-display text-base font-bold text-brand-text">
            Nenhum banner cadastrado ainda
          </p>
          <p className="max-w-xs text-xs text-brand-textMuted">
            Suba banners horizontais para destacar coleções, lançamentos e
            promoções no topo do catálogo.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {banners.map((banner) => (
            <div
              key={banner.id}
              className="flex flex-col gap-3 rounded-2xl border-2 border-brand-cream bg-card p-3 shadow-poki-sm sm:flex-row sm:items-center sm:justify-between sm:p-3.5"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="relative h-16 w-28 shrink-0 overflow-hidden rounded-xl border border-brand-cream bg-brand-background">
                  {banner.image_url ? (
                    <Image
                      src={banner.image_url}
                      alt={banner.title}
                      fill
                      sizes="112px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-brand-primary/40">
                      <ImageIcon className="h-6 w-6" aria-hidden="true" />
                    </div>
                  )}
                </div>

                <div className="min-w-0 space-y-1">
                  <h3 className="truncate font-display text-sm font-bold text-brand-text sm:text-base">
                    {banner.title}
                  </h3>
                  <Badge variant="outline" className="text-[10px]">
                    Ordem #{banner.display_order}
                  </Badge>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-brand-cream pt-2.5 sm:justify-end sm:border-t-0 sm:pt-0">
                <div className="flex items-center gap-2">
                  <Switch
                    checked={banner.active}
                    disabled={togglingId === banner.id}
                    onCheckedChange={(checked) =>
                      handleToggleActive(banner, checked)
                    }
                    aria-label={`Alternar status do banner ${banner.title}`}
                  />
                  <span className="text-xs font-bold text-brand-textMuted">
                    {banner.active ? "Ativo" : "Oculto"}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => openEditModal(banner)}
                    className="h-9 rounded-xl px-3"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Editar</span>
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => setDeletingBanner(banner)}
                    aria-label={`Excluir banner ${banner.title}`}
                    className="h-9 w-9 rounded-xl text-brand-textMuted hover:bg-destructive/10 hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Criar / Editar Banner */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="banner-modal-title"
        >
          <div
            aria-hidden="true"
            onClick={() => !isSaving && setIsModalOpen(false)}
            className="fixed inset-0 bg-brand-text/55 backdrop-blur-[2px]"
          />

          <form
            onSubmit={handleSave}
            className="relative z-10 flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-[28px] border-t-2 border-brand-cream bg-background shadow-poki-card sm:rounded-[28px] sm:border-2"
          >
            <div className="flex items-center justify-between border-b border-brand-border/60 bg-card px-5 py-4">
              <h2
                id="banner-modal-title"
                className="font-display text-lg font-bold text-brand-primary"
              >
                {form.id ? "Editar Banner" : "Novo Banner"}
              </h2>
              <button
                type="button"
                disabled={isSaving}
                onClick={() => setIsModalOpen(false)}
                aria-label="Fechar modal de banner"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-brand-border bg-background text-brand-primary hover:bg-brand-cream"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
              {formError && (
                <div
                  role="alert"
                  className="rounded-2xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-bold text-destructive"
                >
                  {formError}
                </div>
              )}

              <ImageUploadField
                label="Imagem do banner"
                folder="banners"
                value={form.image_url}
                onChange={(url) =>
                  setForm((prev) => ({ ...prev, image_url: url }))
                }
                aspectClassName="aspect-[16/7] sm:max-w-[220px]"
                helperText="Recomendado formato horizontal (ex.: 1200×520 px). Salvo no bucket catalog-images."
              />

              <div className="space-y-1.5">
                <label
                  htmlFor="banner-title"
                  className="block font-display text-sm font-bold text-brand-text"
                >
                  Título do banner *
                </label>
                <input
                  id="banner-title"
                  type="text"
                  required
                  value={form.title}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, title: event.target.value }))
                  }
                  placeholder="Ex.: Coleção Dragões Articulados com 20% OFF"
                  className="h-11 w-full rounded-2xl border-2 border-brand-cream bg-card px-3.5 text-sm text-brand-text focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-ring/40"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="banner-order"
                  className="block font-display text-sm font-bold text-brand-text"
                >
                  Ordem de exibição
                </label>
                <input
                  id="banner-order"
                  type="number"
                  min={0}
                  value={form.display_order}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      display_order: event.target.value,
                    }))
                  }
                  className="h-11 w-full rounded-2xl border-2 border-brand-cream bg-card px-3.5 text-sm text-brand-text focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-ring/40"
                />
              </div>

              <div className="flex items-center justify-between gap-3 rounded-2xl border-2 border-brand-cream bg-card px-4 py-3">
                <div>
                  <p className="font-display text-sm font-bold text-brand-text">
                    Banner ativo
                  </p>
                  <p className="text-[11px] text-brand-textMuted">
                    Exibe este banner no carrossel da página inicial.
                  </p>
                </div>
                <Switch
                  checked={form.active}
                  onCheckedChange={(checked) =>
                    setForm((prev) => ({ ...prev, active: checked }))
                  }
                  aria-label="Banner ativo"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 border-t-2 border-brand-cream bg-card px-5 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3.5">
              <Button
                type="button"
                variant="outline"
                disabled={isSaving}
                onClick={() => setIsModalOpen(false)}
              >
                Cancelar
              </Button>
              <Button type="submit" variant="cta" disabled={isSaving}>
                {isSaving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Salvando...</span>
                  </>
                ) : (
                  <span>Salvar Banner</span>
                )}
              </Button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deletingBanner)}
        title="Excluir banner?"
        description={
          deletingBanner
            ? `Tem certeza que deseja excluir o banner "${deletingBanner.title}"?`
            : ""
        }
        isLoading={isDeleting}
        onCancel={() => setDeletingBanner(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
