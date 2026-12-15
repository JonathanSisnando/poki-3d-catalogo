"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Image as ImageIcon,
  Loader2,
  LogOut,
  Package,
  Settings,
  Tags,
  X,
} from "lucide-react";

import {
  type AdminBanner,
  type AdminCategory,
  type AdminFeedbackTone,
  type AdminProduct,
  type AdminStoreSettings,
  type AdminTabKey,
  type AdminToast,
} from "@/components/admin/admin-types";
import { BannersTab } from "@/components/admin/banners-tab";
import { CategoriesTab } from "@/components/admin/categories-tab";
import { ProductsTab } from "@/components/admin/products-tab";
import { SettingsTab } from "@/components/admin/settings-tab";
import { Button } from "@/components/ui/button";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  DEFAULT_STORE_SETTINGS,
  parseProductVariations,
} from "@/lib/supabase/parsers";
import { cn } from "@/lib/utils";

interface AdminDashboardProps {
  userEmail: string;
  initialProducts: AdminProduct[];
  initialCategories: AdminCategory[];
  initialBanners: AdminBanner[];
  initialSettings: AdminStoreSettings;
}

function normalizeNumber(value: unknown, fallback = 0): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") {
    const parsed = Number(value.replace(",", "."));
    if (Number.isFinite(parsed)) return parsed;
  }
  return fallback;
}

function mapRawProducts(rows: Record<string, unknown>[]): AdminProduct[] {
  return rows.map((row, idx) => {
    const rawPromo =
      row.promo_price !== undefined && row.promo_price !== null
        ? normalizeNumber(row.promo_price, -1)
        : row.promotional_price !== undefined && row.promotional_price !== null
          ? normalizeNumber(row.promotional_price, -1)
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
      price: normalizeNumber(row.price, 0),
      promo_price: rawPromo > 0 ? rawPromo : null,
      image_url: typeof row.image_url === "string" ? row.image_url : null,
      featured: Boolean(row.featured),
      active: row.active === undefined ? true : Boolean(row.active),
      variations: parseProductVariations(row.variations),
    };
  });
}

function mapRawCategories(rows: Record<string, unknown>[]): AdminCategory[] {
  return rows.map((row, idx) => ({
    id: String(row.id ?? idx),
    name: typeof row.name === "string" ? row.name : "",
    slug: typeof row.slug === "string" ? row.slug : "",
    display_order: Math.round(normalizeNumber(row.display_order, idx)),
    active: row.active === undefined ? true : Boolean(row.active),
  }));
}

function mapRawBanners(rows: Record<string, unknown>[]): AdminBanner[] {
  return rows.map((row, idx) => ({
    id: String(row.id ?? idx),
    title: typeof row.title === "string" ? row.title : "",
    image_url: typeof row.image_url === "string" ? row.image_url : null,
    display_order: Math.round(normalizeNumber(row.display_order, idx)),
    active: row.active === undefined ? true : Boolean(row.active),
  }));
}

export function AdminDashboard({
  userEmail,
  initialProducts,
  initialCategories,
  initialBanners,
  initialSettings,
}: AdminDashboardProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTabKey>("products");
  const [products, setProducts] = useState<AdminProduct[]>(initialProducts);
  const [categories, setCategories] =
    useState<AdminCategory[]>(initialCategories);
  const [banners, setBanners] = useState<AdminBanner[]>(initialBanners);
  const [settings, setSettings] = useState<AdminStoreSettings>(initialSettings);

  const [isSigningOut, setIsSigningOut] = useState(false);
  const [toast, setToast] = useState<AdminToast | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showFeedback = useCallback((tone: AdminFeedbackTone, message: string) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), tone, message });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 3600);
  }, []);

  const refreshAll = useCallback(async () => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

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

    if (!productsRes.error && productsRes.data) {
      setProducts(mapRawProducts(productsRes.data as Record<string, unknown>[]));
    }
    if (!categoriesRes.error && categoriesRes.data) {
      setCategories(
        mapRawCategories(categoriesRes.data as Record<string, unknown>[])
      );
    }
    if (!bannersRes.error && bannersRes.data) {
      setBanners(mapRawBanners(bannersRes.data as Record<string, unknown>[]));
    }
    if (!settingsRes.error && settingsRes.data) {
      const row = settingsRes.data as Record<string, unknown>;
      setSettings({
        id: 1,
        store_name:
          typeof row.store_name === "string" && row.store_name.trim()
            ? row.store_name
            : DEFAULT_STORE_SETTINGS.storeName,
        whatsapp_number:
          typeof row.whatsapp_number === "string"
            ? row.whatsapp_number
            : DEFAULT_STORE_SETTINGS.whatsappNumber,
        welcome_message:
          typeof row.welcome_message === "string"
            ? row.welcome_message
            : DEFAULT_STORE_SETTINGS.welcomeMessage,
        footer_note:
          typeof row.footer_note === "string"
            ? row.footer_note
            : DEFAULT_STORE_SETTINGS.footerNote,
      });
    }
  }, []);

  const handleSignOut = async () => {
    const supabase = createSupabaseBrowserClient();
    setIsSigningOut(true);
    try {
      if (supabase) {
        await supabase.auth.signOut();
      }
      router.replace("/admin/login");
      router.refresh();
    } finally {
      setIsSigningOut(false);
    }
  };

  const tabs: Array<{
    key: AdminTabKey;
    label: string;
    count?: number;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    {
      key: "products",
      label: "Produtos",
      count: products.length,
      icon: Package,
    },
    {
      key: "categories",
      label: "Categorias",
      count: categories.length,
      icon: Tags,
    },
    {
      key: "banners",
      label: "Banners",
      count: banners.length,
      icon: ImageIcon,
    },
    {
      key: "settings",
      label: "Configurações",
      icon: Settings,
    },
  ];

  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      {/* Cabeçalho fixo do Painel Administrativo */}
      <header className="sticky top-0 z-40 w-full border-b-2 border-brand-cream bg-card/95 backdrop-blur-md shadow-poki-header">
        <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between gap-2 px-4 sm:h-[72px] sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border-2 border-brand-cream bg-background p-1 shadow-poki-sm sm:h-11 sm:w-11">
              <Image
                src="/images/logo-poki3d.png"
                alt="Logo Poki 3D"
                width={40}
                height={40}
                priority
                className="h-full w-full object-contain"
              />
            </div>
            <div className="min-w-0 leading-none">
              <p className="truncate font-display text-lg font-bold text-brand-primary sm:text-xl">
                Poki <span className="text-brand-cta">3D</span>{" "}
                <span className="text-xs font-semibold text-brand-textMuted">
                  WebCMS
                </span>
              </p>
              {userEmail && (
                <p className="mt-0.5 hidden truncate text-[11px] font-semibold text-brand-textMuted sm:block">
                  {userEmail}
                </p>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Button
              asChild
              variant="outline"
              size="sm"
              className="h-9 rounded-xl px-3"
            >
              <Link href="/" target="_blank" rel="noopener noreferrer">
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Ver vitrine</span>
              </Link>
            </Button>

            <Button
              type="button"
              variant="default"
              size="sm"
              disabled={isSigningOut}
              onClick={handleSignOut}
              className="h-9 rounded-xl px-3"
            >
              {isSigningOut ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>Sair</span>
            </Button>
          </div>
        </div>

        {/* Barra de abas responsivas */}
        <div className="border-t border-brand-cream/80 bg-background/80">
          <nav
            aria-label="Seções do painel administrativo"
            className="no-scrollbar mx-auto flex w-full max-w-5xl items-center gap-1.5 overflow-x-auto px-4 py-2 sm:px-6"
          >
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.key)}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-sm",
                    isActive
                      ? "bg-brand-primary text-primary-foreground shadow-poki-sm"
                      : "border border-brand-cream bg-card text-brand-textMuted hover:border-brand-border hover:text-brand-primary"
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{tab.label}</span>
                  {typeof tab.count === "number" && (
                    <span
                      className={cn(
                        "rounded-full px-1.5 py-0.5 text-[10px] font-extrabold leading-none",
                        isActive
                          ? "bg-white/20 text-white"
                          : "bg-brand-cream text-brand-primary"
                      )}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Conteúdo da aba ativa */}
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 pb-16 sm:px-6 sm:py-8">
        {activeTab === "products" && (
          <ProductsTab
            products={products}
            categories={categories}
            onRefresh={refreshAll}
            onFeedback={showFeedback}
          />
        )}

        {activeTab === "categories" && (
          <CategoriesTab
            categories={categories}
            onRefresh={refreshAll}
            onFeedback={showFeedback}
          />
        )}

        {activeTab === "banners" && (
          <BannersTab
            banners={banners}
            onRefresh={refreshAll}
            onFeedback={showFeedback}
          />
        )}

        {activeTab === "settings" && (
          <SettingsTab
            settings={settings}
            onRefresh={refreshAll}
            onFeedback={showFeedback}
          />
        )}
      </main>

      {/* Toast de feedback do painel */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed inset-x-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-[70] mx-auto max-w-md animate-in slide-in-from-bottom-4 fade-in-0 duration-200"
        >
          <div
            className={cn(
              "flex items-center gap-3 rounded-2xl border-2 px-4 py-3 text-sm font-semibold shadow-poki-card",
              toast.tone === "success"
                ? "border-brand-cta/80 bg-brand-text text-white"
                : "border-destructive bg-destructive text-white"
            )}
          >
            {toast.tone === "success" ? (
              <CheckCircle2
                className="h-5 w-5 shrink-0 text-brand-gold"
                aria-hidden="true"
              />
            ) : (
              <AlertCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
            )}
            <span className="flex-1 text-xs sm:text-sm">{toast.message}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Fechar aviso"
              className="rounded-full p-1 opacity-80 transition hover:bg-white/10 hover:opacity-100"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
