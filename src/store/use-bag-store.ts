"use client";

import { create } from "zustand";
import {
  createJSONStorage,
  persist,
  type StateStorage,
} from "zustand/middleware";

const noopStorage: StateStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
};

export type DeliveryMethod = "retirada" | "entrega";

export interface BagItem {
  /** Chave única baseada no par `productId + variation` */
  id: string;
  productId: string;
  name: string;
  variation: string;
  variationLabel?: string;
  variationHex?: string;
  priceInCents: number;
  quantity: number;
  imageUrl?: string;
}

export interface AddBagItemInput {
  productId: string;
  name: string;
  variation: string;
  variationLabel?: string;
  variationHex?: string;
  priceInCents: number;
  quantity: number;
  imageUrl?: string;
}

/**
 * Gera identificador único combinando produto e variação escolhida.
 * Mesmo produto com cores diferentes => itens distintos; mesma cor => soma quantidade.
 */
export function buildBagItemKey(productId: string, variation: string): string {
  const normalizedVariation = variation.trim().toLowerCase();
  return `${productId}::${normalizedVariation}`;
}

interface LegacyBagItem {
  id?: string;
  productId?: string;
  name?: string;
  variation?: string;
  variationLabel?: string;
  variationHex?: string;
  variations?: Array<{ label?: string; value?: string }>;
  priceInCents?: number;
  quantity?: number;
  imageUrl?: string;
}

function normalizePersistedItems(rawItems: unknown): BagItem[] {
  if (!Array.isArray(rawItems)) return [];

  const merged = new Map<string, BagItem>();

  for (const raw of rawItems as LegacyBagItem[]) {
    if (!raw || typeof raw.productId !== "string" || typeof raw.name !== "string") {
      continue;
    }

    const variation =
      typeof raw.variation === "string" && raw.variation.trim().length > 0
        ? raw.variation.trim()
        : raw.variations?.[0]?.value?.trim() || "Padrão";

    const variationLabel =
      raw.variationLabel ?? raw.variations?.[0]?.label ?? "Cor do filamento";

    const key = buildBagItemKey(raw.productId, variation);
    const qty = Math.max(1, Number(raw.quantity) || 1);
    const existing = merged.get(key);

    if (existing) {
      merged.set(key, { ...existing, quantity: existing.quantity + qty });
    } else {
      merged.set(key, {
        id: key,
        productId: raw.productId,
        name: raw.name,
        variation,
        variationLabel,
        variationHex: raw.variationHex,
        priceInCents: Number(raw.priceInCents) || 0,
        quantity: qty,
        imageUrl: raw.imageUrl,
      });
    }
  }

  return Array.from(merged.values());
}

interface BagStoreState {
  items: BagItem[];
  deliveryMethod: DeliveryMethod;
  notes: string;
  isOpen: boolean;
  hasHydrated: boolean;
  setHasHydrated: (state: boolean) => void;
  openBag: () => void;
  closeBag: () => void;
  toggleBag: () => void;
  addItem: (item: AddBagItemInput) => void;
  incrementItem: (id: string) => void;
  decrementItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  removeItem: (id: string) => void;
  clearBag: () => void;
  setDeliveryMethod: (method: DeliveryMethod) => void;
  setNotes: (notes: string) => void;
}

export const useBagStore = create<BagStoreState>()(
  persist(
    (set) => ({
      items: [],
      deliveryMethod: "retirada",
      notes: "",
      isOpen: false,
      hasHydrated: false,
      setHasHydrated: (state) => set({ hasHydrated: state }),
      openBag: () => set({ isOpen: true }),
      closeBag: () => set({ isOpen: false }),
      toggleBag: () => set((state) => ({ isOpen: !state.isOpen })),
      addItem: (input) =>
        set((state) => {
          const variation = input.variation.trim() || "Padrão";
          const key = buildBagItemKey(input.productId, variation);
          const safeQty = Math.max(1, input.quantity);
          const existing = state.items.find((item) => item.id === key);

          if (existing) {
            return {
              items: state.items.map((item) =>
                item.id === key
                  ? {
                      ...item,
                      quantity: Math.min(99, item.quantity + safeQty),
                      priceInCents: input.priceInCents,
                      imageUrl: input.imageUrl ?? item.imageUrl,
                      variationHex: input.variationHex ?? item.variationHex,
                    }
                  : item
              ),
            };
          }

          return {
            items: [
              ...state.items,
              {
                id: key,
                productId: input.productId,
                name: input.name,
                variation,
                variationLabel: input.variationLabel,
                variationHex: input.variationHex,
                priceInCents: input.priceInCents,
                quantity: Math.min(99, safeQty),
                imageUrl: input.imageUrl,
              },
            ],
          };
        }),
      incrementItem: (id) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.id === id
              ? { ...item, quantity: Math.min(99, item.quantity + 1) }
              : item
          ),
        })),
      decrementItem: (id) =>
        set((state) => ({
          items: state.items
            .map((item) =>
              item.id === id
                ? { ...item, quantity: item.quantity - 1 }
                : item
            )
            .filter((item) => item.quantity > 0),
        })),
      updateQuantity: (id, quantity) =>
        set((state) => {
          if (quantity <= 0) {
            return { items: state.items.filter((item) => item.id !== id) };
          }
          return {
            items: state.items.map((item) =>
              item.id === id
                ? { ...item, quantity: Math.min(99, quantity) }
                : item
            ),
          };
        }),
      removeItem: (id) =>
        set((state) => ({
          items: state.items.filter((item) => item.id !== id),
        })),
      clearBag: () => set({ items: [], notes: "" }),
      setDeliveryMethod: (deliveryMethod) => set({ deliveryMethod }),
      setNotes: (notes) => set({ notes }),
    }),
    {
      name: "poki3d-sacola-storage",
      storage: createJSONStorage(() =>
        typeof window !== "undefined" ? window.localStorage : noopStorage
      ),
      partialize: (state) => ({
        items: state.items,
        deliveryMethod: state.deliveryMethod,
        notes: state.notes,
      }),
      merge: (persistedState, currentState) => {
        const persisted = (persistedState ?? {}) as Partial<BagStoreState>;
        return {
          ...currentState,
          items: normalizePersistedItems(persisted.items),
          deliveryMethod:
            persisted.deliveryMethod === "entrega" ? "entrega" : "retirada",
          notes: typeof persisted.notes === "string" ? persisted.notes : "",
        };
      },
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);

export const selectTotalBagItems = (state: BagStoreState) =>
  state.items.reduce((acc, item) => acc + item.quantity, 0);

export const selectBagSubtotalInCents = (state: BagStoreState) =>
  state.items.reduce(
    (acc, item) => acc + item.priceInCents * item.quantity,
    0
  );
