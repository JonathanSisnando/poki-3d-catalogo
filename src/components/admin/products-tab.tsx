"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import {
  Box,
  Loader2,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from "lucide-react";

import {
  type AdminCategory,
  type AdminFeedbackTone,
  type AdminProduct,
} from "@/components/admin/admin-types";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { ImageUploadField } from "@/components/admin/image-upload-field";
import {
  serializeVariationsForDb,
  VariationsEditor,
} from "@/components/admin/variations-editor";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { formatCurrencyBRL } from "@/lib/format";
import { generateSlug } from "@/lib/slug";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { type ProductVariationGroup } from "@/types/catalog";

interface ProductsTabProps {
  products: AdminProduct[];
  categories: AdminCategory[];
  onRefresh: () => Promise<void>;
  onFeedback: (tone: AdminFeedbackTone, message: string) => void;
}

interface ProductFormState {
  id: string | null;
  name: string;
  description: string;
  category_id: string;
  price: string;
  promo_price: string;
  image_url: string;
  featured: boolean;
  active: boolean;
  variations: ProductVariationGroup[];
  hasSlugColumn: boolean;
}

function parsePriceInput(value: string): number | null {
  const cleaned = value.trim().replace(/\s+/g, "").replace(",", ".");
  if (!cleaned) return null;
  const num = Number(cleaned);
  if (!Number.isFinite(num) || num < 0) return null;
  return Number(num.toFixed(2));
}

function formatPriceInput(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return "";
  return value.toFixed(2).replace(".", ",");
}

export function ProductsTab({
  products,
  categories,
  onRefresh,
  onFeedback,
}: ProductsTabProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [deletingProduct, setDeletingProduct] = useState<AdminProduct | null>(
    null
  );
  const [isDeleting, setIsDeleting] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [form, setForm] = useState<ProductFormState>({
    id: null,
    name: "",
    description: "",
    category_id: "",
    price: "",
    promo_price: "",
    image_url: "",
    featured: false,
    active: true,
    variations: [],
    hasSlugColumn: false,
  });

  const categoryNameMap = useMemo(
    () => new Map(categories.map((cat) => [cat.id, cat.name])),
    [categories]
  );

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return products;
    return products.filter((item) => item.name.toLowerCase().includes(query));
  }, [products, searchQuery]);

  const openCreateModal = () => {
    const detectedSlug = products.some((p) => typeof p.slug === "string");

    setForm({
      id: null,
      name: "",
      description: "",
      category_id: categories[0]?.id ?? "",
      price: "",
      promo_price: "",
      image_url: "",
      featured: false,
      active: true,
      variations: [
        {
          id: "cor-do-filamento",
          label: "Cor do filamento",
          options: [],
        },
      ],
      hasSlugColumn: detectedSlug,
    });
    setFormError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (product: AdminProduct) => {
    setForm({
      id: product.id,
      name: product.name,
      description: product.description,
      category_id: product.category_id ?? "",
      price: formatPriceInput(product.price),
      promo_price: formatPriceInput(product.promo_price),
      image_url: product.image_url ?? "",
      featured: product.featured,
      active: product.active,
      variations: product.variations,
      hasSlugColumn: typeof product.slug === "string",
    });
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleQuickToggleActive = async (
    product: AdminProduct,
    nextActive: boolean
  ) => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      onFeedback("error", "Supabase não configurado.");
      return;
    }

    setTogglingId(product.id);
    try {
      const { error } = await supabase
        .from("products")
        .update({ active: nextActive })
        .eq("id", product.id);

      if (error) {
        onFeedback("error", `Erro ao atualizar status: ${error.message}`);
        return;
      }

      await onRefresh();
      onFeedback(
        "success",
        nextActive
          ? `"${product.name}" agora está visível na vitrine.`
          : `"${product.name}" foi ocultado da vitrine.`
      );
    } finally {
      setTogglingId(null);
    }
  };

  const handleSaveProduct = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const trimmedName = form.name.trim();
    if (!trimmedName) {
      setFormError("Informe o nome do produto.");
      return;
    }

    const parsedPrice = parsePriceInput(form.price);
    if (parsedPrice === null || parsedPrice <= 0) {
      setFormError("Informe um preço válido maior que zero (ex.: 59,90).");
      return;
    }

    const parsedPromo = form.promo_price.trim()
      ? parsePriceInput(form.promo_price)
      : null;

    if (form.promo_price.trim() && (parsedPromo === null || parsedPromo <= 0)) {
      setFormError("Informe um preço promocional válido ou deixe em branco.");
      return;
    }

    if (parsedPromo !== null && parsedPromo >= parsedPrice) {
      setFormError("O preço promocional deve ser menor que o preço normal.");
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setFormError("Supabase não configurado.");
      return;
    }

    const variationsPayload = serializeVariationsForDb(form.variations);

    const payload: Record<string, unknown> = {
      name: trimmedName,
      description: form.description.trim(),
      category_id: form.category_id || null,
      price: parsedPrice,
      promotional_price: parsedPromo,
      image_url: form.image_url.trim() || null,
      featured: form.featured,
      active: form.active,
      variations: variationsPayload,
    };

    if (form.hasSlugColumn) {
      payload.slug = generateSlug(trimmedName);
    }

    setIsSaving(true);
    try {
      const executeWrite = async (data: Record<string, unknown>) => {
        if (form.id) {
          return supabase.from("products").update(data).eq("id", form.id);
        }
        return supabase.from("products").insert(data);
      };

      let currentPayload = { ...payload };
      let { error } = await executeWrite(currentPayload);

      // Compatibilidade automática caso o schema use `promo_price` ou exija `slug`
      for (let attempt = 0; attempt < 2 && error; attempt++) {
        const msg = error.message.toLowerCase();
        if (
          msg.includes("promotional_price") &&
          "promotional_price" in currentPayload
        ) {
          const { promotional_price, ...rest } = currentPayload;
          currentPayload = { ...rest, promo_price: promotional_price };
          ({ error } = await executeWrite(currentPayload));
          continue;
        }
        if (msg.includes("slug") && !("slug" in currentPayload)) {
          currentPayload = {
            ...currentPayload,
            slug: generateSlug(trimmedName),
          };
          ({ error } = await executeWrite(currentPayload));
          continue;
        }
        break;
      }

      if (error) {
        setFormError(`Erro ao salvar produto: ${error.message}`);
        return;
      }

      setIsModalOpen(false);
      await onRefresh();
      onFeedback(
        "success",
        form.id
          ? "Produto atualizado com sucesso!"
          : "Produto cadastrado com sucesso!"
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingProduct) return;
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    setIsDeleting(true);
    try {
      const { error } = await supabase
        .from("products")
        .delete()
        .eq("id", deletingProduct.id);

      if (error) {
        onFeedback("error", `Erro ao excluir produto: ${error.message}`);
        return;
      }

      const deletedName = deletingProduct.name;
      setDeletingProduct(null);
      await onRefresh();
      onFeedback("success", `"${deletedName}" foi excluído.`);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Barra superior: busca + novo produto */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-textMuted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Buscar produto por nome..."
            aria-label="Buscar produto por nome"
            className="h-11 w-full rounded-2xl border-2 border-brand-cream bg-card pl-10 pr-9 text-sm text-brand-text placeholder:text-brand-textMuted/70 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-ring/40"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Limpar busca"
              className="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-brand-textMuted hover:bg-brand-cream hover:text-brand-primary"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        <Button
          type="button"
          variant="cta"
          onClick={openCreateModal}
          className="h-11 w-full rounded-2xl sm:w-auto"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Novo Produto</span>
        </Button>
      </div>

      {/* Lista de produtos */}
      {filteredProducts.length === 0 ? (
        <div className="poki-surface flex flex-col items-center gap-3 px-6 py-10 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-cream text-brand-primary/70">
            <Box className="h-7 w-7" aria-hidden="true" />
          </div>
          <p className="font-display text-base font-bold text-brand-text">
            {searchQuery
              ? `Nenhum produto encontrado para "${searchQuery}"`
              : "Nenhum produto cadastrado ainda"}
          </p>
          <p className="max-w-xs text-xs text-brand-textMuted">
            {searchQuery
              ? "Tente buscar por outro termo ou limpe o filtro."
              : "Cadastre sua primeira peça em impressão 3D clicando em Novo Produto."}
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredProducts.map((product) => {
            const categoryLabel =
              (product.category_id &&
                categoryNameMap.get(product.category_id)) ||
              "Sem categoria";
            const hasPromo =
              product.promo_price !== null &&
              product.promo_price > 0 &&
              product.promo_price < product.price;

            return (
              <div
                key={product.id}
                className="flex flex-col gap-3 rounded-2xl border-2 border-brand-cream bg-card p-3 shadow-poki-sm sm:flex-row sm:items-center sm:justify-between sm:p-3.5"
              >
                {/* Miniatura + dados principais */}
                <div className="flex min-w-0 items-center gap-3">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-brand-cream bg-brand-background">
                    {product.image_url ? (
                      <Image
                        src={product.image_url}
                        alt={product.name}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-brand-primary/40">
                        <Box className="h-6 w-6" aria-hidden="true" />
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <h3 className="truncate font-display text-sm font-bold text-brand-text sm:text-base">
                        {product.name}
                      </h3>
                      {product.featured && (
                        <Badge
                          variant="accent"
                          className="gap-0.5 px-2 py-0 text-[10px]"
                        >
                          <Star
                            className="h-2.5 w-2.5 fill-current"
                            aria-hidden="true"
                          />
                          Destaque
                        </Badge>
                      )}
                    </div>

                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                      <Badge variant="cream" className="text-[10px]">
                        {categoryLabel}
                      </Badge>

                      <div className="flex items-baseline gap-1.5 font-display font-bold">
                        {hasPromo && product.promo_price !== null ? (
                          <>
                            <span className="text-brand-primary">
                              {formatCurrencyBRL(
                                Math.round(product.promo_price * 100)
                              )}
                            </span>
                            <span className="font-sans text-[11px] font-semibold text-brand-textMuted line-through">
                              {formatCurrencyBRL(
                                Math.round(product.price * 100)
                              )}
                            </span>
                          </>
                        ) : (
                          <span className="text-brand-primary">
                            {formatCurrencyBRL(Math.round(product.price * 100))}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Controles: Switch ativo + Editar + Excluir */}
                <div className="flex items-center justify-between gap-2 border-t border-brand-cream pt-2.5 sm:justify-end sm:border-t-0 sm:pt-0">
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={product.active}
                      disabled={togglingId === product.id}
                      onCheckedChange={(checked) =>
                        handleQuickToggleActive(product, checked)
                      }
                      aria-label={`Alternar visibilidade de ${product.name}`}
                    />
                    <span className="text-xs font-bold text-brand-textMuted">
                      {product.active ? "Ativo" : "Oculto"}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => openEditModal(product)}
                      className="h-9 rounded-xl px-3"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Editar</span>
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => setDeletingProduct(product)}
                      aria-label={`Excluir ${product.name}`}
                      className="h-9 w-9 rounded-xl text-brand-textMuted hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal de criação / edição de produto */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-modal-title"
        >
          <div
            aria-hidden="true"
            onClick={() => !isSaving && setIsModalOpen(false)}
            className="fixed inset-0 bg-brand-text/55 backdrop-blur-[2px]"
          />

          <form
            onSubmit={handleSaveProduct}
            className="relative z-10 flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[28px] border-t-2 border-brand-cream bg-background shadow-poki-card sm:rounded-[28px] sm:border-2"
          >
            <div className="flex items-center justify-between border-b border-brand-border/60 bg-card px-5 py-4">
              <h2
                id="product-modal-title"
                className="font-display text-lg font-bold text-brand-primary sm:text-xl"
              >
                {form.id ? "Editar Produto" : "Novo Produto"}
              </h2>
              <button
                type="button"
                disabled={isSaving}
                onClick={() => setIsModalOpen(false)}
                aria-label="Fechar modal de produto"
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
                label="Foto do produto"
                folder="products"
                value={form.image_url}
                onChange={(url) =>
                  setForm((prev) => ({ ...prev, image_url: url }))
                }
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5 sm:col-span-2">
                  <label
                    htmlFor="prod-name"
                    className="block font-display text-sm font-bold text-brand-text"
                  >
                    Nome da peça *
                  </label>
                  <input
                    id="prod-name"
                    type="text"
                    required
                    value={form.name}
                    onChange={(event) =>
                      setForm((prev) => ({ ...prev, name: event.target.value }))
                    }
                    placeholder="Ex.: Dragão Articulado Cristal (30 cm)"
                    className="h-11 w-full rounded-2xl border-2 border-brand-cream bg-card px-3.5 text-sm text-brand-text focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-ring/40"
                  />
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <label
                    htmlFor="prod-category"
                    className="block font-display text-sm font-bold text-brand-text"
                  >
                    Categoria
                  </label>
                  <select
                    id="prod-category"
                    value={form.category_id}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        category_id: event.target.value,
                      }))
                    }
                    className="h-11 w-full rounded-2xl border-2 border-brand-cream bg-card px-3.5 text-sm text-brand-text focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-ring/40"
                  >
                    <option value="">Sem categoria</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="prod-price"
                    className="block font-display text-sm font-bold text-brand-text"
                  >
                    Preço (R$) *
                  </label>
                  <input
                    id="prod-price"
                    type="text"
                    inputMode="decimal"
                    required
                    value={form.price}
                    onChange={(event) =>
                      setForm((prev) => ({ ...prev, price: event.target.value }))
                    }
                    placeholder="Ex.: 69,90"
                    className="h-11 w-full rounded-2xl border-2 border-brand-cream bg-card px-3.5 text-sm text-brand-text focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-ring/40"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="prod-promo"
                    className="block font-display text-sm font-bold text-brand-text"
                  >
                    Preço promocional (opcional)
                  </label>
                  <input
                    id="prod-promo"
                    type="text"
                    inputMode="decimal"
                    value={form.promo_price}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        promo_price: event.target.value,
                      }))
                    }
                    placeholder="Ex.: 54,90"
                    className="h-11 w-full rounded-2xl border-2 border-brand-cream bg-card px-3.5 text-sm text-brand-text focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-ring/40"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="prod-desc"
                  className="block font-display text-sm font-bold text-brand-text"
                >
                  Descrição completa
                </label>
                <textarea
                  id="prod-desc"
                  rows={3}
                  value={form.description}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      description: event.target.value,
                    }))
                  }
                  placeholder="Descreva medidas, material (PLA/PETG), acabamento e usos da peça..."
                  className="w-full resize-none rounded-2xl border-2 border-brand-cream bg-card px-3.5 py-2.5 text-sm text-brand-text focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-ring/40"
                />
              </div>

              {/* Switches: Destaque + Ativo */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="flex items-center justify-between gap-3 rounded-2xl border-2 border-brand-cream bg-card px-4 py-3">
                  <div>
                    <p className="font-display text-sm font-bold text-brand-text">
                      Produto em destaque
                    </p>
                    <p className="text-[11px] text-brand-textMuted">
                      Marca o item como destaque no catálogo.
                    </p>
                  </div>
                  <Switch
                    checked={form.featured}
                    onCheckedChange={(checked) =>
                      setForm((prev) => ({ ...prev, featured: checked }))
                    }
                    aria-label="Produto em destaque"
                  />
                </div>

                <div className="flex items-center justify-between gap-3 rounded-2xl border-2 border-brand-cream bg-card px-4 py-3">
                  <div>
                    <p className="font-display text-sm font-bold text-brand-text">
                      Visível na vitrine
                    </p>
                    <p className="text-[11px] text-brand-textMuted">
                      Controla se o item aparece para clientes.
                    </p>
                  </div>
                  <Switch
                    checked={form.active}
                    onCheckedChange={(checked) =>
                      setForm((prev) => ({ ...prev, active: checked }))
                    }
                    aria-label="Visível na vitrine"
                  />
                </div>
              </div>

              {/* Editor dinâmico de variações (JSONB) */}
              <VariationsEditor
                groups={form.variations}
                onChange={(variations) =>
                  setForm((prev) => ({ ...prev, variations }))
                }
              />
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
                  <span>Salvar Produto</span>
                )}
              </Button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deletingProduct)}
        title="Excluir produto?"
        description={
          deletingProduct
            ? `Tem certeza que deseja excluir "${deletingProduct.name}"? Esta ação não pode ser desfeita.`
            : ""
        }
        isLoading={isDeleting}
        onCancel={() => setDeletingProduct(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
