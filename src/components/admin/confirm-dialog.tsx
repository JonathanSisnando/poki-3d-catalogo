"use client";

import { useEffect } from "react";
import { AlertTriangle, Loader2, X } from "lucide-react";

import { Button } from "@/components/ui/button";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  isLoading?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Sim, excluir",
  isLoading = false,
  onCancel,
  onConfirm,
}: ConfirmDialogProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isLoading) {
        onCancel();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, isLoading, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div
        aria-hidden="true"
        onClick={() => !isLoading && onCancel()}
        className="fixed inset-0 bg-brand-text/55 backdrop-blur-[2px] animate-in fade-in-0 duration-150"
      />

      <div className="relative z-10 w-full max-w-sm rounded-sticker border-2 border-brand-cream bg-card p-5 shadow-poki-card animate-in zoom-in-95 fade-in-0 duration-150">
        <button
          type="button"
          disabled={isLoading}
          onClick={onCancel}
          aria-label="Fechar confirmação"
          className="absolute right-3.5 top-3.5 flex h-8 w-8 items-center justify-center rounded-full text-brand-textMuted transition hover:bg-brand-cream hover:text-brand-primary disabled:opacity-40"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
          <AlertTriangle className="h-5 w-5" aria-hidden="true" />
        </div>

        <h3
          id="confirm-dialog-title"
          className="mt-3 font-display text-lg font-bold text-brand-text"
        >
          {title}
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-brand-textMuted">
          {description}
        </p>

        <div className="mt-5 flex items-center justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isLoading}
            onClick={onCancel}
          >
            Cancelar
          </Button>
          <Button
            type="button"
            variant="destructive"
            size="sm"
            disabled={isLoading}
            onClick={onConfirm}
          >
            {isLoading ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                <span>Excluindo...</span>
              </>
            ) : (
              <span>{confirmLabel}</span>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
