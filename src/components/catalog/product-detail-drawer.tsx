"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Box, Check, Minus, Plus, ShoppingBag, Sparkles, X } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrencyBRL } from "@/lib/format";
import { cn } from "@/lib/utils";
import { type CatalogProduct } from "@/types/catalog";

export interface SelectedProductPayload {
  product: CatalogProduct;
  variationSummary: string;
  variationLabel: string;
  variationHex?: string;
  quantity: number;
}

interface ProductDetailDrawerProps {
  product: CatalogProduct | null;
  onClose: () => void;
  onAddToBag: (payload: SelectedProductPayload) => void;
}

export function ProductDetailDrawer({
  product,
  onClose,
  onAddToBag,
}: ProductDetailDrawerProps) {
  const [selectedByGroup, setSelectedByGroup] = useState<Record<string, string>>(
    {}
  );
  const [quantity, setQuantity] = useState<number>(1);
  const [validationError, setValidationError] = useState<string | null>(null);

  // Inicializa seleção padrão por grupo ao abrir um produto
  useEffect(() => {
    if (!product) return;
    const defaults: Record<string, string> = {};
    for (const group of product.variationGroups) {
      if (group.options[0]) {
        defaults[group.id] = group.options[0].id;
      }
    }
    setSelectedByGroup(defaults);
    setQuantity(1);
    setValidationError(null);
  }, [product]);

  // Trava scroll do body e permite fechar com Escape
  useEffect(() => {
    if (!product) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [product, onClose]);

  if (!product) return null;

  const hasPromo =
    typeof product.originalPriceInCents === "number" &&
    product.originalPriceInCents > product.priceInCents;

  const totalPriceInCents = product.priceInCents * quantity;

  const handleConfirmAdd = () => {
    const selectedLabels: string[] = [];
    let primaryHex: string | undefined;

    for (const group of product.variationGroups) {
      const selectedId = selectedByGroup[group.id];
      const matched = group.options.find((opt) => opt.id === selectedId);
      if (!matched) {
        setValidationError(
          `Selecione uma opção de ${group.label.toLowerCase()} para continuar.`
        );
        return;
      }
      selectedLabels.push(matched.label);
      if (!primaryHex && matched.hex) {
        primaryHex = matched.hex;
      }
    }

    const variationSummary =
      selectedLabels.length > 0 ? selectedLabels.join(" • ") : "Padrão";

    const variationLabel =
      product.variationGroups.map((g) => g.label).join(" / ") || "Variação";

    onAddToBag({
      product,
      variationSummary,
      variationLabel,
      variationHex: primaryHex,
      quantity,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-drawer-title"
    >
      {/* Fundo escurecido */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-brand-text/55 backdrop-blur-[2px] animate-in fade-in-0 duration-200"
      />

      {/* Gaveta inferior (mobile) / Modal centralizado (desktop) */}
      <div className="relative z-10 flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-[28px] border-t-2 border-brand-cream bg-background shadow-poki-card animate-in slide-in-from-bottom-8 fade-in-0 duration-200 sm:rounded-[28px] sm:border-2">
        {/* Cabeçalho + alça no mobile */}
        <div className="flex items-center justify-between border-b border-brand-border/60 bg-background/95 px-4 pb-3 pt-2.5 sm:px-5 sm:pt-4">
          <div className="flex items-center gap-2">
            <Badge variant="cream">{product.categoryName}</Badge>
            {product.badge && <Badge variant="accent">{product.badge}</Badge>}
          </div>

          <span
            aria-hidden="true"
            className="absolute left-1/2 top-2 h-1.5 w-11 -translate-x-1/2 rounded-full bg-brand-border sm:hidden"
          />

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar detalhes do produto"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-brand-border bg-card text-brand-primary transition hover:bg-brand-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Conteúdo rolável */}
        <div className="flex-1 space-y-5 overflow-y-auto px-4 py-4 sm:px-5">
          {/* Foto ampliada */}
          <div className="relative mx-auto aspect-square w-full max-w-[270px] overflow-hidden rounded-sticker border-2 border-brand-cream bg-card shadow-poki-sm sm:max-w-[300px]">
            {product.imageUrl ? (
              <Image
                src={product.imageUrl}
                alt={product.name}
                fill
                sizes="(max-width: 640px) 270px, 300px"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-brand-primary/45">
                <Box className="h-12 w-12 stroke-[1.75]" aria-hidden="true" />
                <span className="text-xs font-bold">Imagem em breve</span>
              </div>
            )}
          </div>

          {/* Título, preço e especificação */}
          <div className="space-y-1.5">
            <h2
              id="product-drawer-title"
              className="font-display text-xl font-bold leading-snug text-brand-text sm:text-2xl"
            >
              {product.name}
            </h2>

            <div className="flex flex-wrap items-baseline gap-2">
              <span className="font-display text-2xl font-bold text-brand-primary">
                {formatCurrencyBRL(product.priceInCents)}
              </span>
              {hasPromo && product.originalPriceInCents && (
                <span className="text-sm font-semibold text-brand-textMuted line-through">
                  {formatCurrencyBRL(product.originalPriceInCents)}
                </span>
              )}
            </div>

            {product.shortSpec && (
              <p className="inline-flex items-center gap-1.5 rounded-full bg-brand-cream/70 px-3 py-1 text-xs font-bold text-brand-primary">
                <Sparkles
                  className="h-3.5 w-3.5 text-brand-cta"
                  aria-hidden="true"
                />
                <span>{product.shortSpec}</span>
              </p>
            )}
          </div>

          {/* Descrição completa */}
          <p className="whitespace-pre-line text-sm leading-relaxed text-brand-textMuted">
            {product.description}
          </p>

          {/* Seletores obrigatórios vindos do JSONB `variations` */}
          {product.variationGroups.map((group) => {
            const activeId = selectedByGroup[group.id];
            const activeOption = group.options.find(
              (opt) => opt.id === activeId
            );

            return (
              <fieldset key={group.id} className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <legend className="font-display text-sm font-bold text-brand-text">
                    {group.label}
                    {activeOption ? (
                      <span className="ml-1.5 font-sans text-xs font-semibold text-brand-primary">
                        — {activeOption.label}
                      </span>
                    ) : null}
                  </legend>
                  <span className="rounded-full bg-brand-secondaryDark px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                    Obrigatório
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {group.options.map((option) => {
                    const isSelected = option.id === activeId;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => {
                          setSelectedByGroup((prev) => ({
                            ...prev,
                            [group.id]: option.id,
                          }));
                          setValidationError(null);
                        }}
                        className={cn(
                          "flex items-center justify-between gap-2 rounded-2xl border-2 px-3 py-2.5 text-left text-xs font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98] sm:text-sm",
                          isSelected
                            ? "border-brand-primary bg-brand-cream/85 text-brand-primary shadow-poki-sm ring-2 ring-brand-cta/50"
                            : "border-brand-cream bg-card text-brand-text hover:border-brand-border"
                        )}
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          {option.hex && (
                            <span
                              aria-hidden="true"
                              className="h-4 w-4 shrink-0 rounded-full border border-brand-text/25 shadow-inner"
                              style={{ backgroundColor: option.hex }}
                            />
                          )}
                          <span className="truncate">{option.label}</span>
                        </span>

                        {isSelected && (
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-primary text-white">
                            <Check
                              className="h-3 w-3 stroke-[3]"
                              aria-hidden="true"
                            />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            );
          })}

          {validationError && (
            <p role="alert" className="text-xs font-bold text-destructive">
              {validationError}
            </p>
          )}
        </div>

        {/* Barra inferior fixa: Quantidade + Adicionar à Sacola */}
        <div className="border-t-2 border-brand-cream bg-card px-4 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3.5 sm:px-5">
          <div className="flex items-center gap-3">
            <div
              aria-label="Quantidade"
              className="flex h-12 shrink-0 items-center rounded-full border-2 border-brand-cream bg-background px-1"
            >
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={quantity <= 1}
                aria-label="Diminuir quantidade"
                className="flex h-9 w-9 items-center justify-center rounded-full text-brand-primary transition hover:bg-brand-cream disabled:opacity-35"
              >
                <Minus className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
              </button>

              <span className="min-w-7 text-center font-display text-base font-bold text-brand-text">
                {quantity}
              </span>

              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                disabled={quantity >= 20}
                aria-label="Aumentar quantidade"
                className="flex h-9 w-9 items-center justify-center rounded-full text-brand-primary transition hover:bg-brand-cream disabled:opacity-35"
              >
                <Plus className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
              </button>
            </div>

            <Button
              type="button"
              variant="cta"
              size="lg"
              onClick={handleConfirmAdd}
              className="h-12 flex-1 gap-1.5 rounded-full px-3.5 text-[13px] font-bold sm:gap-2 sm:px-5 sm:text-base"
            >
              <ShoppingBag
                className="h-4 w-4 shrink-0 stroke-[2.25]"
                aria-hidden="true"
              />
              <span>Adicionar à Sacola</span>
              <span className="hidden sm:inline">
                • {formatCurrencyBRL(totalPriceInCents)}
              </span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
