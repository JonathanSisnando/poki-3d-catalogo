"use client";

import { useEffect } from "react";
import Image from "next/image";
import {
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Store,
  Trash2,
  Truck,
  X,
} from "lucide-react";

import { useStoreSettings } from "@/components/providers/store-settings-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrencyBRL } from "@/lib/format";
import { cn } from "@/lib/utils";
import {
  buildWhatsAppOrderUrl,
  DELIVERY_METHOD_LABELS,
} from "@/lib/whatsapp";
import {
  selectBagSubtotalInCents,
  selectTotalBagItems,
  useBagStore,
  type DeliveryMethod,
} from "@/store/use-bag-store";

const DELIVERY_OPTIONS: Array<{
  value: DeliveryMethod;
  label: string;
  helper: string;
}> = [
  {
    value: "retirada",
    label: DELIVERY_METHOD_LABELS.retirada,
    helper: "Combine o melhor horário",
  },
  {
    value: "entrega",
    label: DELIVERY_METHOD_LABELS.entrega,
    helper: "Combinamos pelo WhatsApp",
  },
];

export function BagDrawer() {
  const { whatsappNumber, welcomeMessage } = useStoreSettings();
  const isOpen = useBagStore((state) => state.isOpen);
  const closeBag = useBagStore((state) => state.closeBag);
  const hasHydrated = useBagStore((state) => state.hasHydrated);
  const items = useBagStore((state) => state.items);
  const deliveryMethod = useBagStore((state) => state.deliveryMethod);
  const notes = useBagStore((state) => state.notes);
  const incrementItem = useBagStore((state) => state.incrementItem);
  const decrementItem = useBagStore((state) => state.decrementItem);
  const removeItem = useBagStore((state) => state.removeItem);
  const clearBag = useBagStore((state) => state.clearBag);
  const setDeliveryMethod = useBagStore((state) => state.setDeliveryMethod);
  const setNotes = useBagStore((state) => state.setNotes);

  const totalItems = useBagStore(selectTotalBagItems);
  const totalInCents = useBagStore(selectBagSubtotalInCents);

  // Trava scroll da página e fecha com Escape enquanto a gaveta estiver aberta
  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeBag();
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, closeBag]);

  if (!isOpen) return null;

  const visibleItems = hasHydrated ? items : [];
  const visibleTotalItems = hasHydrated ? totalItems : 0;
  const visibleTotalInCents = hasHydrated ? totalInCents : 0;

  const whatsappOrderUrl = buildWhatsAppOrderUrl(
    {
      items: visibleItems,
      deliveryMethod,
      notes,
      totalInCents: visibleTotalInCents,
      welcomeMessage,
    },
    whatsappNumber
  );

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bag-drawer-title"
    >
      {/* Backdrop */}
      <div
        aria-hidden="true"
        onClick={closeBag}
        className="fixed inset-0 bg-brand-text/55 backdrop-blur-[2px] animate-in fade-in-0 duration-200"
      />

      {/* Sheet lateral mobile-first */}
      <div className="relative z-10 flex h-dvh w-full max-w-[430px] flex-col border-l-2 border-brand-cream bg-background shadow-poki-card animate-in slide-in-from-right duration-200 sm:rounded-l-[28px]">
        {/* Cabeçalho da gaveta */}
        <div className="flex items-center justify-between gap-2 border-b-2 border-brand-cream bg-card/90 px-4 py-3.5 sm:px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-cream text-brand-primary">
              <ShoppingBag className="h-4 w-4 stroke-[2.25]" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="bag-drawer-title"
                className="font-display text-lg font-bold leading-none text-brand-text"
              >
                Minha Sacola
              </h2>
              <p className="mt-0.5 text-xs font-semibold text-brand-textMuted">
                {visibleTotalItems === 0
                  ? "Nenhum item selecionado"
                  : visibleTotalItems === 1
                    ? "1 peça selecionada"
                    : `${visibleTotalItems} peças selecionadas`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {visibleItems.length > 0 && (
              <button
                type="button"
                onClick={clearBag}
                aria-label="Limpar todos os itens da sacola"
                className="inline-flex h-9 items-center gap-1 rounded-full px-2.5 text-xs font-bold text-brand-textMuted transition hover:bg-destructive/10 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Limpar</span>
              </button>
            )}

            <button
              type="button"
              onClick={closeBag}
              aria-label="Fechar sacola"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-brand-border bg-background text-brand-primary transition hover:bg-brand-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Estado vazio */}
        {visibleItems.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 py-10 text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-brand-cream bg-card text-brand-primary/70 shadow-poki-sm">
              <ShoppingBag className="h-9 w-9 stroke-[1.9]" aria-hidden="true" />
            </div>
            <h3 className="mt-5 font-display text-xl font-bold text-brand-text">
              Sua sacola está vazia
            </h3>
            <p className="mt-2 max-w-[270px] text-sm leading-relaxed text-brand-textMuted">
              Explore o catálogo da Poki 3D, escolha a cor do filamento das suas
              peças favoritas e monte seu pedido em poucos toques.
            </p>
            <Button
              type="button"
              variant="cta"
              size="lg"
              onClick={closeBag}
              className="mt-6 w-full max-w-[240px]"
            >
              Voltar ao catálogo
            </Button>
          </div>
        ) : (
          <>
            {/* Lista de itens + opções do pedido */}
            <div className="flex-1 space-y-5 overflow-y-auto px-4 py-4 sm:px-5">
              {/* Itens da sacola */}
              <ul aria-label="Itens na sacola" className="space-y-3">
                {visibleItems.map((item) => {
                  const itemTotalInCents = item.priceInCents * item.quantity;
                  return (
                    <li
                      key={item.id}
                      className="flex gap-3 rounded-2xl border-2 border-brand-cream bg-card p-3 shadow-poki-sm"
                    >
                      {/* Miniatura */}
                      <div className="relative h-[72px] w-[72px] shrink-0 overflow-hidden rounded-xl border border-brand-cream bg-brand-background">
                        {item.imageUrl ? (
                          <Image
                            src={item.imageUrl}
                            alt={item.name}
                            fill
                            sizes="72px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-brand-primary/40">
                            <ShoppingBag className="h-6 w-6" aria-hidden="true" />
                          </div>
                        )}
                      </div>

                      {/* Detalhes + controles */}
                      <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h3 className="line-clamp-2 font-display text-sm font-bold leading-snug text-brand-text">
                              {item.name}
                            </h3>
                            <div className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-brand-cream/80 px-2.5 py-0.5 text-[11px] font-bold text-brand-primary">
                              {item.variationHex && (
                                <span
                                  aria-hidden="true"
                                  className="h-2.5 w-2.5 rounded-full border border-brand-text/25"
                                  style={{ backgroundColor: item.variationHex }}
                                />
                              )}
                              <span>{item.variation}</span>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeItem(item.id)}
                            aria-label={`Remover ${item.name} (${item.variation})`}
                            title="Remover item"
                            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-brand-textMuted transition hover:bg-destructive/10 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>

                        <div className="flex items-center justify-between gap-2">
                          {/* Quantidade (- / +) */}
                          <div className="flex h-8 items-center rounded-full border border-brand-border bg-background px-0.5">
                            <button
                              type="button"
                              onClick={() => decrementItem(item.id)}
                              aria-label={`Diminuir quantidade de ${item.name}`}
                              className="flex h-7 w-7 items-center justify-center rounded-full text-brand-primary transition hover:bg-brand-cream"
                            >
                              <Minus
                                className="h-3.5 w-3.5 stroke-[2.5]"
                                aria-hidden="true"
                              />
                            </button>
                            <span className="min-w-6 text-center font-display text-xs font-bold text-brand-text">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => incrementItem(item.id)}
                              disabled={item.quantity >= 99}
                              aria-label={`Aumentar quantidade de ${item.name}`}
                              className="flex h-7 w-7 items-center justify-center rounded-full text-brand-primary transition hover:bg-brand-cream disabled:opacity-35"
                            >
                              <Plus
                                className="h-3.5 w-3.5 stroke-[2.5]"
                                aria-hidden="true"
                              />
                            </button>
                          </div>

                          {/* Subtotal do item */}
                          <span className="font-display text-sm font-bold text-brand-primary">
                            {formatCurrencyBRL(itemTotalInCents)}
                          </span>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>

              {/* Seletor de forma de recebimento */}
              <fieldset className="space-y-2">
                <legend className="font-display text-sm font-bold text-brand-text">
                  Forma de recebimento
                </legend>
                <div className="grid grid-cols-2 gap-2">
                  {DELIVERY_OPTIONS.map((option) => {
                    const isSelected = deliveryMethod === option.value;
                    const Icon = option.value === "retirada" ? Store : Truck;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setDeliveryMethod(option.value)}
                        className={cn(
                          "flex flex-col items-start gap-1 rounded-2xl border-2 p-3 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98]",
                          isSelected
                            ? "border-brand-primary bg-brand-cream/85 text-brand-primary shadow-poki-sm ring-2 ring-brand-cta/50"
                            : "border-brand-cream bg-card text-brand-text hover:border-brand-border"
                        )}
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                        <span className="text-xs font-extrabold leading-tight">
                          {option.label}
                        </span>
                        <span className="text-[10px] font-semibold text-brand-textMuted">
                          {option.helper}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {/* Campo opcional de observações */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="bag-order-notes"
                    className="font-display text-sm font-bold text-brand-text"
                  >
                    Observações do pedido
                  </label>
                  <Badge variant="outline" className="text-[10px] font-semibold">
                    Opcional
                  </Badge>
                </div>
                <textarea
                  id="bag-order-notes"
                  rows={3}
                  maxLength={300}
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  placeholder="Ex.: nome para gravar no chaveiro, tamanho especial ou detalhes de personalização..."
                  className="w-full resize-none rounded-2xl border-2 border-brand-cream bg-card px-3.5 py-2.5 text-sm text-brand-text placeholder:text-brand-textMuted/70 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-ring/40"
                />
              </div>
            </div>

            {/* Rodapé fixo com total estimado e CTA WhatsApp */}
            <div className="border-t-2 border-brand-cream bg-card px-4 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3.5 sm:px-5">
              <div className="mb-3 flex items-baseline justify-between gap-2">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wide text-brand-textMuted">
                    Total estimado
                  </span>
                  <p className="text-[11px] font-medium text-brand-textMuted">
                    Sem checkout — combinamos tudo no WhatsApp
                  </p>
                </div>
                <span className="font-display text-2xl font-bold text-brand-primary">
                  {formatCurrencyBRL(visibleTotalInCents)}
                </span>
              </div>

              <Button
                asChild
                variant="cta"
                size="lg"
                className="h-12 w-full gap-2 rounded-full text-sm font-bold sm:text-base"
              >
                <a
                  href={whatsappOrderUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle className="h-5 w-5" aria-hidden="true" />
                  <span>Enviar Pedido no WhatsApp</span>
                </a>
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
