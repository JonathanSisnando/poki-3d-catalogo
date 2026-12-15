export interface StoreSettings {
  id: number;
  storeName: string;
  whatsappNumber: string;
  welcomeMessage: string;
  footerNote: string;
}

export interface CatalogCategory {
  id: string;
  name: string;
  slug: string;
  displayOrder: number;
}

export interface ProductVariationOption {
  id: string;
  label: string;
  hex?: string;
}

export interface ProductVariationGroup {
  id: string;
  label: string;
  options: ProductVariationOption[];
}

export interface CatalogProduct {
  id: string;
  slug: string;
  name: string;
  categoryId: string | null;
  categoryName: string;
  priceInCents: number;
  originalPriceInCents?: number;
  badge?: string;
  imageUrl?: string;
  shortSpec?: string;
  description: string;
  variationGroups: ProductVariationGroup[];
  displayOrder: number;
}

export interface CatalogBanner {
  id: string;
  title: string;
  subtitle?: string;
  badge?: string;
  imageUrl?: string;
  linkUrl?: string;
  ctaLabel?: string;
  targetCategory?: string;
  theme: "primary" | "cta" | "olive";
  displayOrder: number;
}

export interface StorefrontCatalogData {
  categories: CatalogCategory[];
  products: CatalogProduct[];
  banners: CatalogBanner[];
  isConfigured: boolean;
  errorMessage?: string;
}
