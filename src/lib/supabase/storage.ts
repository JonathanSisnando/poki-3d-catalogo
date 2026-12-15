"use client";

import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { generateSlug } from "@/lib/slug";

export const CATALOG_IMAGES_BUCKET = "catalog-images";
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export async function uploadCatalogImage(
  file: File,
  folder: "products" | "banners"
): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Selecione um arquivo de imagem válido (PNG, JPG ou WebP).");
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error("A imagem deve ter no máximo 5 MB.");
  }

  const supabase = createSupabaseBrowserClient();
  if (!supabase) {
    throw new Error(
      "Supabase não configurado. Verifique NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY."
    );
  }

  const rawExt = file.name.split(".").pop()?.toLowerCase() ?? "webp";
  const safeExt = /^[a-z0-9]{2,5}$/.test(rawExt) ? rawExt : "webp";
  const baseName = generateSlug(file.name.replace(/\.[^.]+$/, "")).slice(0, 32) || "imagem";
  const randomSuffix = Math.random().toString(36).slice(2, 8);
  const filePath = `${folder}/${Date.now()}-${baseName}-${randomSuffix}.${safeExt}`;

  const { error: uploadError } = await supabase.storage
    .from(CATALOG_IMAGES_BUCKET)
    .upload(filePath, file, {
      cacheControl: "3600",
      upsert: false,
      contentType: file.type,
    });

  if (uploadError) {
    throw new Error(
      `Falha ao enviar imagem para o bucket "${CATALOG_IMAGES_BUCKET}": ${uploadError.message}`
    );
  }

  const { data } = supabase.storage
    .from(CATALOG_IMAGES_BUCKET)
    .getPublicUrl(filePath);

  if (!data?.publicUrl) {
    throw new Error("Não foi possível obter a URL pública da imagem enviada.");
  }

  return data.publicUrl;
}
