import { cache } from "react";

import { getSupabaseEnv } from "@/lib/supabase/config";
import {
  DEFAULT_STORE_SETTINGS,
  mapBannerRow,
  mapCategoryRow,
  mapProductRow,
  mapStoreSettingsRow,
} from "@/lib/supabase/parsers";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  type CatalogBanner,
  type CatalogCategory,
  type CatalogProduct,
  type StorefrontCatalogData,
  type StoreSettings,
} from "@/types/catalog";

/**
 * Busca o registro único (`id = 1`) de `store_settings`, deduplicado por request.
 */
export const getStoreSettings = cache(async (): Promise<StoreSettings> => {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return DEFAULT_STORE_SETTINGS;
  }

  try {
    const { data, error } = await supabase
      .from("store_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle();

    if (error || !data) {
      return DEFAULT_STORE_SETTINGS;
    }

    return mapStoreSettingsRow(data);
  } catch {
    return DEFAULT_STORE_SETTINGS;
  }
});

/**
 * Busca categorias, produtos e banners ativos no PostgreSQL ordenados por `display_order`.
 */
export async function getStorefrontCatalogData(): Promise<StorefrontCatalogData> {
  const { isConfigured } = getSupabaseEnv();
  const supabase = await createSupabaseServerClient();

  if (!isConfigured || !supabase) {
    return {
      categories: [],
      products: [],
      banners: [],
      isConfigured: false,
      errorMessage:
        "Configure NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY no arquivo .env.local para carregar o catálogo.",
    };
  }

  try {
    const [categoriesRes, bannersRes, initialProductsRes] = await Promise.all([
      supabase
        .from("categories")
        .select("*")
        .eq("active", true)
        .order("display_order", { ascending: true }),
      supabase
        .from("banners")
        .select("*")
        .eq("active", true)
        .order("display_order", { ascending: true }),
      supabase
        .from("products")
        .select("*")
        .eq("active", true)
        .order("featured", { ascending: false })
        .order("created_at", { ascending: false }),
    ]);

    // Fallback caso alguma coluna de ordenação opcional não exista em `products`
    const productsRes = initialProductsRes.error
      ? await supabase.from("products").select("*").eq("active", true)
      : initialProductsRes;

    const errors = [
      categoriesRes.error?.message,
      bannersRes.error?.message,
      productsRes.error?.message,
    ].filter(Boolean);

    const categories: CatalogCategory[] = (categoriesRes.data ?? [])
      .map((row, idx) => mapCategoryRow(row, idx))
      .filter((item): item is CatalogCategory => item !== null);

    const categoryMap = new Map(categories.map((cat) => [cat.id, cat]));

    const banners: CatalogBanner[] = (bannersRes.data ?? [])
      .map((row, idx) => mapBannerRow(row, idx))
      .filter((item): item is CatalogBanner => item !== null);

    const products: CatalogProduct[] = (productsRes.data ?? [])
      .map((row, idx) => mapProductRow(row, idx, categoryMap))
      .filter((item): item is CatalogProduct => item !== null);

    return {
      categories,
      products,
      banners,
      isConfigured: true,
      errorMessage: errors.length > 0 ? errors[0] : undefined,
    };
  } catch (err) {
    return {
      categories: [],
      products: [],
      banners: [],
      isConfigured: true,
      errorMessage:
        err instanceof Error
          ? err.message
          : "Não foi possível carregar o catálogo no momento.",
    };
  }
}
