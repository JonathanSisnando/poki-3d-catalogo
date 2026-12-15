"use client";

import Image from "next/image";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";

import { useStoreSettings } from "@/components/providers/store-settings-provider";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { selectTotalBagItems, useBagStore } from "@/store/use-bag-store";

interface HeaderProps {
  onOpenBag?: () => void;
}

function BrandNameDisplay({ storeName }: { storeName: string }) {
  const trimmed = storeName.trim();
  if (/^poki\s*3d$/i.test(trimmed)) {
    return (
      <>
        <span className="text-brand-primary">Poki</span>{" "}
        <span className="text-brand-cta">3D</span>
      </>
    );
  }

  const parts = trimmed.split(/\s+/);
  if (parts.length >= 2) {
    const last = parts[parts.length - 1];
    const rest = parts.slice(0, -1).join(" ");
    return (
      <>
        <span className="text-brand-primary">{rest}</span>{" "}
        <span className="text-brand-cta">{last}</span>
      </>
    );
  }

  return <span className="text-brand-primary">{trimmed || "Poki 3D"}</span>;
}

export function Header({ onOpenBag }: HeaderProps) {
  const { storeName } = useStoreSettings();
  const hasHydrated = useBagStore((state) => state.hasHydrated);
  const totalItems = useBagStore(selectTotalBagItems);
  const openBag = useBagStore((state) => state.openBag);
  const displayCount = hasHydrated ? totalItems : 0;
  const formattedCount = displayCount > 99 ? "99+" : String(displayCount);

  const handleBagClick = () => {
    if (onOpenBag) {
      onOpenBag();
      return;
    }
    openBag();
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b-2 border-brand-cream bg-background/95 backdrop-blur-md shadow-poki-header">
      <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-4 sm:h-[72px] sm:px-6">
        {/* Espaço dedicado para a logo da Poki 3D */}
        <Link
          href="/"
          aria-label={`${storeName} — Ir para o início`}
          className="group flex items-center gap-2.5 rounded-2xl py-1 pr-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border-2 border-brand-cream bg-card p-1 shadow-poki-sm transition-transform duration-150 group-hover:scale-[1.03] group-active:scale-95 sm:h-12 sm:w-12">
            <Image
              src="/images/logo-poki3d.png"
              alt={`Logo ${storeName}`}
              width={44}
              height={44}
              priority
              className="h-full w-full object-contain"
            />
          </div>

          <div className="flex flex-col leading-none">
            <span className="font-display text-xl font-bold tracking-tight sm:text-2xl">
              <BrandNameDisplay storeName={storeName} />
            </span>
            <span className="mt-0.5 text-[11px] font-semibold tracking-wide text-brand-textMuted">
              Impressão 3D sob medida
            </span>
          </div>
        </Link>

        {/* Botão da sacola com contador reativo */}
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={handleBagClick}
          aria-label={
            displayCount === 1
              ? "Sacola com 1 item"
              : `Sacola com ${displayCount} itens`
          }
          title="Minha sacola"
          className="relative h-11 w-11 rounded-2xl border-2 border-brand-cream bg-card text-brand-primary shadow-poki-sm hover:border-brand-cta/60 hover:bg-brand-cream/50 active:scale-95"
        >
          <ShoppingBag className="h-5 w-5 stroke-[2.25]" aria-hidden="true" />
          <span
            aria-live="polite"
            className={cn(
              "absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full px-1 font-display text-[11px] font-bold leading-none ring-2 ring-background transition-colors",
              displayCount > 0
                ? "bg-brand-cta text-brand-text shadow-poki-sm"
                : "bg-brand-cream text-brand-primary"
            )}
          >
            {formattedCount}
          </span>
        </Button>
      </div>
    </header>
  );
}
