import { type ProductVariationGroup } from "@/types/catalog";

export interface AdminCategory {
  id: string;
  name: string;
  slug: string;
  display_order: number;
  active: boolean;
}

export interface AdminProduct {
  id: string;
  name: string;
  slug?: string;
  description: string;
  category_id: string | null;
  price: number;
  promo_price: number | null;
  image_url: string | null;
  featured: boolean;
  active: boolean;
  variations: ProductVariationGroup[];
}

export interface AdminBanner {
  id: string;
  title: string;
  image_url: string | null;
  display_order: number;
  active: boolean;
}

export interface AdminStoreSettings {
  id: number;
  store_name: string;
  whatsapp_number: string;
  welcome_message: string;
  footer_note: string;
}

export type AdminFeedbackTone = "success" | "error";

export interface AdminToast {
  id: number;
  tone: AdminFeedbackTone;
  message: string;
}

export type AdminTabKey = "products" | "categories" | "banners" | "settings";
