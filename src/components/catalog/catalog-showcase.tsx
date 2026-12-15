"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AlertCircle, MessageCircle, PackageOpen } from "lucide-react";

import { CategoryFilterBar } from "@/components/catalog/category-filter-bar";
import {
  CatalogToast,
  type ToastMessage,
} from "@/components/catalog/catalog-toast";
import { ProductCard } from "@/components/catalog/product-card";
import {
  ProductDetailDrawer,
  type SelectedProductPayload,
} from "@/components/catalog/product-detail-drawer";
import { PromoBannerCarousel } from "@/components/catalog/promo-banner-carousel";
import { useStoreSettings } from "@/components/providers/store-settings-provider";
import { Button } from "@/components/ui/button";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { useBagStore } from "@/store/use-bag-store";
import {
  type CatalogProduct,
  type StorefrontCatalogData,
} from "@/types/catalog";

interface CatalogShowcaseProps {
  initialData: StorefrontCatalogData;
}

export function CatalogShowcase({ initialData }: CatalogShowcaseProps) {
  const { storeName, whatsappNumber, welcomeMessage } = useStoreSettings();
  const [selectedCategory, setSelectedCategory] = useState<string>("Todos");
  const [activeProduct, setActiveProduct] = useState<CatalogProduct | null>(
    null
  );
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const addItem = useBagStore((state) => state.addItem);
  const openBag = useBagStore((state) => state.openBag);

  const categoryLabels = useMemo(() => {
    const names = new Set<string>(["Todos"]);
    for (const cat of initialData.categories) {
      names.add(cat.name);
    }
    for (const prod of initialData.products) {
      if (prod.categoryName && prod.categoryName !== "Catálogo") {
        names.add(prod.categoryName);
      }
    }
    return Array.from(names);
  }, [initialData.categories, initialData.products]);

  const filteredProducts = useMemo(() => {
    if (selectedCategory === "Todos") {
      return initialData.products;
    }
    return initialData.products.filter(
      (product) =>
        product.categoryName.toLowerCase() === selectedCategory.toLowerCase()
    );
  }, [initialData.products, selectedCategory]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = (title: string, description: string) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), title, description });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 3400);
  };

  const handleAddToBag = ({
    product,
    variationSummary,
    variationLabel,
    variationHex,
    quantity,
  }: SelectedProductPayload) => {
    addItem({
      productId: product.id,
      name: product.name,
      variation: variationSummary,
      variationLabel,
      variationHex,
      priceInCents: product.priceInCents,
      quantity,
      imageUrl: product.imageUrl,
    });

    setActiveProduct(null);
    showToast(
      "Item adicionado à sacola!",
      `${quantity}x ${product.name} (${variationSummary})`
    );
  };

  const whatsappContactHref = buildWhatsAppUrl(whatsappNumber, welcomeMessage);

  return (
    <div className="flex flex-col gap-5 sm:gap-7">
      {/* Aviso amigável caso as credenciais ainda não estejam preenchidas ou ocorra falha de consulta */}
      {initialData.errorMessage && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-2xl border-2 border-brand-cta/50 bg-brand-cream/75 px-4 py-3 text-xs text-brand-text shadow-poki-sm"
        >
          <AlertCircle
            className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary"
            aria-hidden="true"
          />
          <div className="space-y-0.5">
            <p className="font-display font-bold text-brand-primary">
              Conexão com o banco de dados
            </p>
            <p className="leading-relaxed text-brand-textMuted">
              {initialData.errorMessage}
            </p>
          </div>
        </div>
      )}

      {/* 1. Carrossel horizontal compacto de banners promocionais */}
      <PromoBannerCarousel
        banners={initialData.banners}
        onSelectCategory={(category) => setSelectedCategory(category)}
      />

      {/* 2. Barra horizontal rolável de filtro por categorias */}
      <section aria-label="Categorias do catálogo" className="space-y-3">
        {categoryLabels.length > 1 && (
          <CategoryFilterBar
            categories={categoryLabels}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
          />
        )}

        {/* Cabeçalho da vitrine com contador */}
        <div className="flex items-baseline justify-between gap-2 pt-0.5">
          <h1 className="font-display text-lg font-bold text-brand-primary sm:text-xl">
            {selectedCategory === "Todos"
              ? `Catálogo ${storeName}`
              : selectedCategory}
          </h1>
          <span className="text-xs font-semibold text-brand-textMuted">
            {filteredProducts.length === 0
              ? "0 peças"
              : filteredProducts.length === 1
                ? "1 peça disponível"
                : `${filteredProducts.length} peças disponíveis`}
          </span>
        </div>

        {/* 3. Grade de produtos em 2 colunas no mobile ou estado vazio amigável */}
        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onSelect={setActiveProduct}
              />
            ))}
          </div>
        ) : initialData.products.length === 0 ? (
          <div className="poki-surface flex flex-col items-center gap-3 px-6 py-10 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-cream text-brand-primary/75">
              <PackageOpen className="h-8 w-8 stroke-[1.8]" aria-hidden="true" />
            </div>
            <h2 className="font-display text-lg font-bold text-brand-text">
              Nosso catálogo está sendo preparado!
            </h2>
            <p className="max-w-sm text-sm leading-relaxed text-brand-textMuted">
              Ainda não há peças cadastradas e ativas por aqui. Enquanto
              subimos as novidades, você pode fazer um orçamento personalizado
              direto pelo WhatsApp.
            </p>
            <Button asChild variant="cta" size="default" className="mt-1">
              <a
                href={whatsappContactHref}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Chamar no WhatsApp</span>
              </a>
            </Button>
          </div>
        ) : (
          <div className="poki-surface flex flex-col items-center gap-3 px-6 py-10 text-center">
            <PackageOpen
              className="h-9 w-9 text-brand-primary/60"
              aria-hidden="true"
            />
            <p className="font-display text-base font-bold text-brand-text">
              Nenhuma peça encontrada em &ldquo;{selectedCategory}&rdquo;
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setSelectedCategory("Todos")}
            >
              Ver todas as peças
            </Button>
          </div>
        )}
      </section>

      {/* 4. Gaveta inferior / Modal de detalhes do produto */}
      <ProductDetailDrawer
        product={activeProduct}
        onClose={() => setActiveProduct(null)}
        onAddToBag={handleAddToBag}
      />

      {/* Feedback visual (Toast) ao adicionar item */}
      <CatalogToast
        toast={toast}
        onDismiss={() => setToast(null)}
        onOpenBag={openBag}
      />
    </div>
  );
}
