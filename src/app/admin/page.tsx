import { redirect } from "next/navigation";

import { AdminDashboard } from "@/components/admin/admin-dashboard";
import {
  type AdminBanner,
  type AdminCategory,
  type AdminProduct,
  type AdminStoreSettings,
} from "@/components/admin/admin-types";
import {
  DEFAULT_STORE_SETTINGS,
  parseProductVariations,
} from "@/lib/supabase/parsers";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

function toNumber(value: unknown, fallback = 0): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") {
    const parsed = Number(value.replace(",", "."));
    if (Number.isFinite(parsed)) return parsed;
  }
  return fallback;
}

export default async function AdminPage() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    redirect("/admin/login");
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/admin/login");
  }

  const [initialProductsRes, categoriesRes, bannersRes, settingsRes] =
    await Promise.all([
      supabase
        .from("products")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("categories")
        .select("*")
        .order("display_order", { ascending: true }),
      supabase
        .from("banners")
        .select("*")
        .order("display_order", { ascending: true }),
      supabase.from("store_settings").select("*").eq("id", 1).maybeSingle(),
    ]);

  const productsRes = initialProductsRes.error
    ? await supabase.from("products").select("*")
    : initialProductsRes;

  const initialProducts: AdminProduct[] = (
    (productsRes.data ?? []) as Record<string, unknown>[]
  ).map((row, idx) => {
    const rawPromo =
      row.promo_price !== undefined && row.promo_price !== null
        ? toNumber(row.promo_price, -1)
        : row.promotional_price !== undefined && row.promotional_price !== null
          ? toNumber(row.promotional_price, -1)
          : -1;

    return {
      id: String(row.id ?? idx),
      name: typeof row.name === "string" ? row.name : "",
      ...(typeof row.slug === "string" ? { slug: row.slug } : {}),
      description: typeof row.description === "string" ? row.description : "",
      category_id:
        row.category_id !== undefined && row.category_id !== null
          ? String(row.category_id)
          : null,
      price: toNumber(row.price, 0),
      promo_price: rawPromo > 0 ? rawPromo : null,
      image_url: typeof row.image_url === "string" ? row.image_url : null,
      featured: Boolean(row.featured),
      active: row.active === undefined ? true : Boolean(row.active),
      variations: parseProductVariations(row.variations),
    };
  });

  const initialCategories: AdminCategory[] = (
    (categoriesRes.data ?? []) as Record<string, unknown>[]
  ).map((row, idx) => ({
    id: String(row.id ?? idx),
    name: typeof row.name === "string" ? row.name : "",
    slug: typeof row.slug === "string" ? row.slug : "",
    display_order: Math.round(toNumber(row.display_order, idx)),
    active: row.active === undefined ? true : Boolean(row.active),
  }));

  const initialBanners: AdminBanner[] = (
    (bannersRes.data ?? []) as Record<string, unknown>[]
  ).map((row, idx) => ({
    id: String(row.id ?? idx),
    title: typeof row.title === "string" ? row.title : "",
    image_url: typeof row.image_url === "string" ? row.image_url : null,
    display_order: Math.round(toNumber(row.display_order, idx)),
    active: row.active === undefined ? true : Boolean(row.active),
  }));

  const settingsRow = (settingsRes.data ?? null) as Record<
    string,
    unknown
  > | null;
  const initialSettings: AdminStoreSettings = {
    id: 1,
    store_name:
      typeof settingsRow?.store_name === "string" &&
      settingsRow.store_name.trim()
        ? settingsRow.store_name
        : DEFAULT_STORE_SETTINGS.storeName,
    whatsapp_number:
      typeof settingsRow?.whatsapp_number === "string"
        ? settingsRow.whatsapp_number
        : DEFAULT_STORE_SETTINGS.whatsappNumber,
    welcome_message:
      typeof settingsRow?.welcome_message === "string"
        ? settingsRow.welcome_message
        : DEFAULT_STORE_SETTINGS.welcomeMessage,
    footer_note:
      typeof settingsRow?.footer_note === "string"
        ? settingsRow.footer_note
        : DEFAULT_STORE_SETTINGS.footerNote,
  };

  return (
    <AdminDashboard
      userEmail={user.email ?? ""}
      initialProducts={initialProducts}
      initialCategories={initialCategories}
      initialBanners={initialBanners}
      initialSettings={initialSettings}
    />
  );
}
