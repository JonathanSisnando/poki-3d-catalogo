"use client";

import Image from "next/image";
import { Box, SlidersHorizontal } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrencyBRL } from "@/lib/format";
import { type CatalogProduct } from "@/types/catalog";

interface ProductCardProps {
  product: CatalogProduct;
  onSelect: (product: CatalogProduct) => void;
}

export function ProductCard({ product, onSelect }: ProductCardProps) {
  const hasPromo =
    typeof product.originalPriceInCents === "number" &&
    product.originalPriceInCents > product.priceInCents;

  const primaryGroup = product.variationGroups[0];
  const colorSwatches = primaryGroup
    ? primaryGroup.options.filter((opt) => Boolean(opt.hex)).slice(0, 4)
    : [];

  return (
    <article className="group flex flex-col overflow-hidden rounded-[20px] border-2 border-brand-cream bg-card p-2.5 shadow-poki-card transition-all duration-150 hover:border-brand-border">
      {/* Área clicável da foto quadrada */}
      <button
        type="button"
        onClick={() => onSelect(product)}
        aria-label={`Ver detalhes de ${product.name}`}
        className="relative aspect-square w-full overflow-hidden rounded-2xl bg-brand-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {product.imageUrl ? (
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 48vw, (max-width: 1024px) 32vw, 24vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-brand-primary/45">
            <Box className="h-9 w-9 stroke-[1.75]" aria-hidden="true" />
            <span className="text-[11px] font-bold">Peça 3D</span>
          </div>
        )}

        {product.badge && (
          <Badge
            variant="accent"
            className="absolute left-2 top-2 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide"
          >
            {product.badge}
          </Badge>
        )}
      </button>

      {/* Informações do produto */}
      <div className="mt-2.5 flex flex-1 flex-col">
        {/* Prévia das variações disponíveis */}
        {primaryGroup && primaryGroup.options.length > 0 ? (
          <div className="mb-1 flex items-center gap-1">
            {colorSwatches.map((opt) => (
              <span
                key={opt.id}
                title={opt.label}
                className="h-2.5 w-2.5 rounded-full border border-brand-text/20"
                style={{ backgroundColor: opt.hex }}
              />
            ))}
            <span className="ml-0.5 truncate text-[10px] font-semibold text-brand-textMuted">
              {primaryGroup.options.length === 1
                ? primaryGroup.options[0].label
                : `${primaryGroup.options.length} opções`}
            </span>
          </div>
        ) : (
          <div className="mb-1 h-[15px]" aria-hidden="true" />
        )}

        <button
          type="button"
          onClick={() => onSelect(product)}
          className="rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <h3 className="line-clamp-2 min-h-[2.35rem] font-display text-[13px] font-semibold leading-snug text-brand-text transition-colors group-hover:text-brand-primary sm:text-sm">
            {product.name}
          </h3>
        </button>

        {/* Preço em Reais (com original riscado quando houver promoção) */}
        <div className="mt-2 flex flex-col">
          {hasPromo && product.originalPriceInCents ? (
            <span className="text-[11px] font-semibold leading-none text-brand-textMuted line-through">
              {formatCurrencyBRL(product.originalPriceInCents)}
            </span>
          ) : (
            <span className="h-[11px]" aria-hidden="true" />
          )}
          <span className="mt-0.5 font-display text-base font-bold leading-tight text-brand-primary sm:text-lg">
            {formatCurrencyBRL(product.priceInCents)}
          </span>
        </div>

        {/* Botão compacto para escolher opções */}
        <Button
          type="button"
          variant="cta"
          size="sm"
          onClick={() => onSelect(product)}
          className="mt-2.5 h-9 w-full gap-1.5 rounded-xl px-2.5 text-xs font-bold"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Escolher</span>
        </Button>
      </div>
    </article>
  );
}
