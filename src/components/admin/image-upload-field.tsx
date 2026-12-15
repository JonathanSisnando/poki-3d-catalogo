"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ImagePlus, Loader2, Trash2, Upload } from "lucide-react";

import { Button } from "@/components/ui/button";
import { uploadCatalogImage } from "@/lib/supabase/storage";
import { cn } from "@/lib/utils";

interface ImageUploadFieldProps {
  label: string;
  folder: "products" | "banners";
  value: string;
  onChange: (url: string) => void;
  aspectClassName?: string;
  helperText?: string;
}

export function ImageUploadField({
  label,
  folder,
  value,
  onChange,
  aspectClassName = "aspect-square max-w-[160px]",
  helperText = "PNG, JPG ou WebP até 5 MB. Enviado direto para o bucket catalog-images.",
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadError(null);
    setIsUploading(true);
    try {
      const publicUrl = await uploadCatalogImage(file, folder);
      onChange(publicUrl);
    } catch (err) {
      setUploadError(
        err instanceof Error
          ? err.message
          : "Não foi possível enviar a imagem."
      );
    } finally {
      setIsUploading(false);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  };

  return (
    <div className="space-y-2">
      <label className="block font-display text-sm font-bold text-brand-text">
        {label}
      </label>

      <div className="flex flex-col gap-3 rounded-2xl border-2 border-dashed border-brand-border bg-background/70 p-3.5 sm:flex-row sm:items-center">
        <div
          className={cn(
            "relative flex w-full shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-brand-cream bg-card",
            aspectClassName
          )}
        >
          {value ? (
            <Image
              src={value}
              alt="Prévia da imagem"
              fill
              sizes="240px"
              className="object-cover"
            />
          ) : (
            <div className="flex flex-col items-center gap-1 p-3 text-center text-brand-primary/45">
              <ImagePlus className="h-7 w-7" aria-hidden="true" />
              <span className="text-[11px] font-bold">Sem imagem</span>
            </div>
          )}

          {isUploading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-brand-text/60 text-white backdrop-blur-[1px]">
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
              <span className="text-[11px] font-bold">Enviando...</span>
            </div>
          )}
        </div>

        <div className="flex flex-1 flex-col gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isUploading}
              onClick={() => inputRef.current?.click()}
              className="rounded-xl"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{value ? "Trocar imagem" : "Enviar imagem"}</span>
            </Button>

            {value && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={isUploading}
                onClick={() => onChange("")}
                className="rounded-xl text-destructive hover:bg-destructive/10 hover:text-destructive"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Remover</span>
              </Button>
            )}
          </div>

          <p className="text-[11px] leading-snug text-brand-textMuted">
            {helperText}
          </p>

          {uploadError && (
            <p role="alert" className="text-xs font-bold text-destructive">
              {uploadError}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
