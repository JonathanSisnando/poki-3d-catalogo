"use client";

import { CheckCircle2, X } from "lucide-react";

export interface ToastMessage {
  id: number;
  title: string;
  description: string;
}

interface CatalogToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
  onOpenBag?: () => void;
}

export function CatalogToast({
  toast,
  onDismiss,
  onOpenBag,
}: CatalogToastProps) {
  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-x-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-50 mx-auto max-w-md animate-in slide-in-from-bottom-4 fade-in-0 duration-200"
    >
      <div className="flex items-center gap-3 rounded-2xl border-2 border-brand-cta/80 bg-brand-text px-4 py-3 text-brand-background shadow-poki-card">
        <CheckCircle2
          className="h-5 w-5 shrink-0 text-brand-gold"
          aria-hidden="true"
        />
        <div className="min-w-0 flex-1">
          <p className="font-display text-sm font-bold leading-tight text-white">
            {toast.title}
          </p>
          <p className="mt-0.5 truncate text-xs font-medium text-brand-cream/90">
            {toast.description}
          </p>
        </div>

        {onOpenBag && (
          <button
            type="button"
            onClick={() => {
              onDismiss();
              onOpenBag();
            }}
            className="shrink-0 rounded-full bg-brand-cta px-3 py-1.5 text-xs font-extrabold text-brand-text transition hover:bg-brand-gold"
          >
            Ver sacola
          </button>
        )}

        <button
          type="button"
          onClick={onDismiss}
          aria-label="Fechar aviso"
          className="rounded-full p-1 text-brand-cream/80 transition hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
