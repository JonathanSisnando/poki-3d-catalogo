"use client";

import { useState } from "react";
import { Loader2, Pencil, Plus, Tags, Trash2, X } from "lucide-react";

import {
  type AdminCategory,
  type AdminFeedbackTone,
} from "@/components/admin/admin-types";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { generateSlug } from "@/lib/slug";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

interface CategoriesTabProps {
  categories: AdminCategory[];
  onRefresh: () => Promise<void>;
  onFeedback: (tone: AdminFeedbackTone, message: string) => void;
}

interface CategoryFormState {
  id: string | null;
  name: string;
  slug: string;
  slugManuallyEdited: boolean;
  display_order: string;
  active: boolean;
}

export function CategoriesTab({
  categories,
  onRefresh,
  onFeedback,
}: CategoriesTabProps) {
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [deletingCategory, setDeletingCategory] =
    useState<AdminCategory | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [form, setForm] = useState<CategoryFormState>({
    id: null,
    name: "",
    slug: "",
    slugManuallyEdited: false,
    display_order: "0",
    active: true,
  });

  const openCreateModal = () => {
    const nextOrder =
      categories.length > 0
        ? Math.max(...categories.map((c) => c.display_order)) + 1
        : 1;
    setForm({
      id: null,
      name: "",
      slug: "",
      slugManuallyEdited: false,
      display_order: String(nextOrder),
      active: true,
    });
    setFormError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (category: AdminCategory) => {
    setForm({
      id: category.id,
      name: category.name,
      slug: category.slug,
      slugManuallyEdited: true,
      display_order: String(category.display_order),
      active: category.active,
    });
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleToggleActive = async (
    category: AdminCategory,
    nextActive: boolean
  ) => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    setTogglingId(category.id);
    try {
      const { error } = await supabase
        .from("categories")
        .update({ active: nextActive })
        .eq("id", category.id);

      if (error) {
        onFeedback("error", `Erro ao atualizar categoria: ${error.message}`);
        return;
      }

      await onRefresh();
      onFeedback(
        "success",
        nextActive
          ? `Categoria "${category.name}" ativada.`
          : `Categoria "${category.name}" ocultada.`
      );
    } finally {
      setTogglingId(null);
    }
  };

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const trimmedName = form.name.trim();
    if (!trimmedName) {
      setFormError("Informe o nome da categoria.");
      return;
    }

    const finalSlug = generateSlug(form.slug.trim() || trimmedName);
    if (!finalSlug) {
      setFormError("Não foi possível gerar um slug válido para esta categoria.");
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setFormError("Supabase não configurado.");
      return;
    }

    const payload = {
      name: trimmedName,
      slug: finalSlug,
      display_order: Math.max(0, parseInt(form.display_order, 10) || 0),
      active: form.active,
    };

    setIsSaving(true);
    try {
      const { error } = form.id
        ? await supabase.from("categories").update(payload).eq("id", form.id)
        : await supabase.from("categories").insert(payload);

      if (error) {
        setFormError(`Erro ao salvar categoria: ${error.message}`);
        return;
      }

      setIsModalOpen(false);
      await onRefresh();
      onFeedback(
        "success",
        form.id
          ? "Categoria atualizada com sucesso!"
          : "Categoria criada com sucesso!"
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingCategory) return;
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    setIsDeleting(true);
    try {
      const { error } = await supabase
        .from("categories")
        .delete()
        .eq("id", deletingCategory.id);

      if (error) {
        onFeedback(
          "error",
          `Não foi possível excluir: ${error.message}`
        );
        return;
      }

      const name = deletingCategory.name;
      setDeletingCategory(null);
      await onRefresh();
      onFeedback("success", `Categoria "${name}" excluída.`);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-lg font-bold text-brand-primary">
            Categorias do Catálogo
          </h2>
          <p className="text-xs text-brand-textMuted">
            Organize os filtros da vitrine definindo ordem e visibilidade.
          </p>
        </div>

        <Button
          type="button"
          variant="cta"
          onClick={openCreateModal}
          className="h-11 w-full rounded-2xl sm:w-auto"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Nova Categoria</span>
        </Button>
      </div>

      {categories.length === 0 ? (
        <div className="poki-surface flex flex-col items-center gap-3 px-6 py-10 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-cream text-brand-primary/70">
            <Tags className="h-7 w-7" aria-hidden="true" />
          </div>
          <p className="font-display text-base font-bold text-brand-text">
            Nenhuma categoria cadastrada
          </p>
          <p className="max-w-xs text-xs text-brand-textMuted">
            Crie categorias como Articulados, Gamer, Decoração ou Chaveiros para
            organizar seus produtos.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {categories.map((category) => (
            <div
              key={category.id}
              className="flex flex-col gap-3 rounded-2xl border-2 border-brand-cream bg-card p-3.5 shadow-poki-sm sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-display text-base font-bold text-brand-text">
                    {category.name}
                  </h3>
                  <Badge variant="outline" className="text-[10px]">
                    Ordem #{category.display_order}
                  </Badge>
                </div>
                <p className="font-mono text-xs text-brand-textMuted">
                  /{category.slug}
                </p>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-brand-cream pt-2.5 sm:justify-end sm:border-t-0 sm:pt-0">
                <div className="flex items-center gap-2">
                  <Switch
                    checked={category.active}
                    disabled={togglingId === category.id}
                    onCheckedChange={(checked) =>
                      handleToggleActive(category, checked)
                    }
                    aria-label={`Alternar status da categoria ${category.name}`}
                  />
                  <span className="text-xs font-bold text-brand-textMuted">
                    {category.active ? "Ativa" : "Oculta"}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => openEditModal(category)}
                    className="h-9 rounded-xl px-3"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Editar</span>
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => setDeletingCategory(category)}
                    aria-label={`Excluir categoria ${category.name}`}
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

      {/* Modal Criar / Editar Categoria */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="category-modal-title"
        >
          <div
            aria-hidden="true"
            onClick={() => !isSaving && setIsModalOpen(false)}
            className="fixed inset-0 bg-brand-text/55 backdrop-blur-[2px]"
          />

          <form
            onSubmit={handleSave}
            className="relative z-10 flex w-full max-w-md flex-col overflow-hidden rounded-t-[28px] border-t-2 border-brand-cream bg-background shadow-poki-card sm:rounded-[28px] sm:border-2"
          >
            <div className="flex items-center justify-between border-b border-brand-border/60 bg-card px-5 py-4">
              <h2
                id="category-modal-title"
                className="font-display text-lg font-bold text-brand-primary"
              >
                {form.id ? "Editar Categoria" : "Nova Categoria"}
              </h2>
              <button
                type="button"
                disabled={isSaving}
                onClick={() => setIsModalOpen(false)}
                aria-label="Fechar modal de categoria"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-brand-border bg-background text-brand-primary hover:bg-brand-cream"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-4 px-5 py-4">
              {formError && (
                <div
                  role="alert"
                  className="rounded-2xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-bold text-destructive"
                >
                  {formError}
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="cat-name"
                  className="block font-display text-sm font-bold text-brand-text"
                >
                  Nome *
                </label>
                <input
                  id="cat-name"
                  type="text"
                  required
                  value={form.name}
                  onChange={(event) => {
                    const nextName = event.target.value;
                    setForm((prev) => ({
                      ...prev,
                      name: nextName,
                      slug: prev.slugManuallyEdited
                        ? prev.slug
                        : generateSlug(nextName),
                    }));
                  }}
                  placeholder="Ex.: Decoração 3D"
                  className="h-11 w-full rounded-2xl border-2 border-brand-cream bg-card px-3.5 text-sm text-brand-text focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-ring/40"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="cat-slug"
                  className="block font-display text-sm font-bold text-brand-text"
                >
                  Slug (gerado automaticamente)
                </label>
                <input
                  id="cat-slug"
                  type="text"
                  value={form.slug}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      slug: generateSlug(event.target.value),
                      slugManuallyEdited: true,
                    }))
                  }
                  placeholder="decoracao-3d"
                  className="h-11 w-full rounded-2xl border-2 border-brand-cream bg-card px-3.5 font-mono text-xs text-brand-text focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-ring/40"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="cat-order"
                  className="block font-display text-sm font-bold text-brand-text"
                >
                  Ordem de exibição
                </label>
                <input
                  id="cat-order"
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
                    Categoria ativa
                  </p>
                  <p className="text-[11px] text-brand-textMuted">
                    Exibe esta categoria na barra de filtros da vitrine.
                  </p>
                </div>
                <Switch
                  checked={form.active}
                  onCheckedChange={(checked) =>
                    setForm((prev) => ({ ...prev, active: checked }))
                  }
                  aria-label="Categoria ativa"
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
                  <span>Salvar Categoria</span>
                )}
              </Button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deletingCategory)}
        title="Excluir categoria?"
        description={
          deletingCategory
            ? `Tem certeza que deseja excluir a categoria "${deletingCategory.name}"? Produtos vinculados poderão ficar sem categoria.`
            : ""
        }
        isLoading={isDeleting}
        onCancel={() => setDeletingCategory(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
