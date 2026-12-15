import {
  type CatalogBanner,
  type CatalogCategory,
  type CatalogProduct,
  type ProductVariationGroup,
  type ProductVariationOption,
  type StoreSettings,
} from "@/types/catalog";

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  id: 1,
  storeName: "Poki 3D",
  whatsappNumber: "5500000000000",
  welcomeMessage: "Olá, Poki 3D! Vim pelo catálogo e gostaria de fazer um pedido:",
  footerNote:
    "Peças criativas em impressão 3D com escolha de cores, tamanhos e acabamentos personalizados. Monte sua sacola e finalize seu pedido diretamente pelo WhatsApp.",
};

const FILAMENT_COLOR_HINTS: Array<{ match: RegExp; hex: string }> = [
  { match: /preto|black|grafite|chumbo/i, hex: "#2A2623" },
  { match: /branco|white|gelo|p[eé]rola|marfim/i, hex: "#F7F3EC" },
  { match: /caramelo|marrom|cacau|caf[eé]|madeira|wood|bronze/i, hex: "#9E4F22" },
  { match: /dourado|ouro|gold|amarelo|mel/i, hex: "#EAB128" },
  { match: /laranja|orange|coral|terracota/i, hex: "#F69002" },
  { match: /oliva|musgo|militar/i, hex: "#918A45" },
  { match: /verde|green|menta|esmeralda/i, hex: "#3D8B5B" },
  { match: /azul|blue|celeste|marinho|ciano/i, hex: "#2E6DB4" },
  { match: /vermelho|red|vinho|rubi|bord[oô]/i, hex: "#C8372D" },
  { match: /rosa|pink|magenta|salm[aã]o/i, hex: "#E36B95" },
  { match: /roxo|lil[aá]s|violeta|purple/i, hex: "#7A4BB8" },
  { match: /prata|cinza|silver|gray|grey/i, hex: "#A8A29E" },
  { match: /bege|creme|areia/i, hex: "#E8D2B0" },
];

function slugifyId(input: string, fallback: string): string {
  const normalized = input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return normalized || fallback;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (typeof value === "object" && value !== null && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return null;
}

function asNonEmptyString(value: unknown): string | undefined {
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : undefined;
  }
  return undefined;
}

function asNumber(value: unknown): number | undefined {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === "string") {
    const normalized = value.trim().replace(",", ".");
    const parsed = Number(normalized);
    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }
  return undefined;
}

export function inferFilamentHex(label: string): string | undefined {
  for (const hint of FILAMENT_COLOR_HINTS) {
    if (hint.match.test(label)) {
      return hint.hex;
    }
  }
  return undefined;
}

function parseOptionItem(
  raw: unknown,
  index: number
): ProductVariationOption | null {
  if (typeof raw === "string") {
    const label = raw.trim();
    if (!label) return null;
    return {
      id: slugifyId(label, `opcao-${index + 1}`),
      label,
      hex: inferFilamentHex(label),
    };
  }

  const obj = asRecord(raw);
  if (!obj) return null;

  const label =
    asNonEmptyString(obj.label) ??
    asNonEmptyString(obj.name) ??
    asNonEmptyString(obj.value) ??
    asNonEmptyString(obj.title);

  if (!label) return null;

  const explicitHex =
    asNonEmptyString(obj.hex) ??
    asNonEmptyString(obj.color) ??
    asNonEmptyString(obj.swatch);

  return {
    id: asNonEmptyString(obj.id) ?? slugifyId(label, `opcao-${index + 1}`),
    label,
    hex: explicitHex ?? inferFilamentHex(label),
  };
}

/**
 * Converte a coluna JSONB `variations` de `products` para grupos normalizados.
 * Aceita múltiplos formatos comuns no PostgreSQL:
 * 1) Array de grupos: `[{ name: "Cor do filamento", options: ["Preto", "Branco"] }]`
 * 2) Array simples de objetos: `[{ label: "Preto Fosco", hex: "#2A2623" }]`
 * 3) Array simples de strings: `["Preto Fosco", "Branco", "Dourado"]`
 * 4) Objeto chave-valor: `{ "Cor do filamento": ["Preto", "Branco"], "Tamanho": ["P", "M"] }`
 */
export function parseProductVariations(
  rawVariations: unknown
): ProductVariationGroup[] {
  let source = rawVariations;

  if (typeof source === "string") {
    const trimmed = source.trim();
    if (!trimmed) return [];
    try {
      source = JSON.parse(trimmed);
    } catch {
      return [];
    }
  }

  if (!source) return [];

  // Formato 4: Objeto chave-valor `{ "Cor do filamento": [...] }`
  const sourceObj = asRecord(source);
  if (sourceObj) {
    // Caso especial: objeto único representando um grupo `{ label, options }`
    if (Array.isArray(sourceObj.options) || Array.isArray(sourceObj.values)) {
      const label =
        asNonEmptyString(sourceObj.label) ??
        asNonEmptyString(sourceObj.name) ??
        asNonEmptyString(sourceObj.title) ??
        "Cor do filamento";
      const rawList = Array.isArray(sourceObj.options)
        ? sourceObj.options
        : (sourceObj.values as unknown[]);
      const options = rawList
        .map((item, idx) => parseOptionItem(item, idx))
        .filter((item): item is ProductVariationOption => item !== null);
      return options.length > 0
        ? [{ id: slugifyId(label, "variacao-1"), label, options }]
        : [];
    }

    const groups: ProductVariationGroup[] = [];
    Object.entries(sourceObj).forEach(([key, val], idx) => {
      if (!Array.isArray(val)) return;
      const options = val
        .map((item, optIdx) => parseOptionItem(item, optIdx))
        .filter((item): item is ProductVariationOption => item !== null);
      if (options.length > 0) {
        groups.push({
          id: slugifyId(key, `variacao-${idx + 1}`),
          label: key,
          options,
        });
      }
    });
    return groups;
  }

  if (!Array.isArray(source) || source.length === 0) {
    return [];
  }

  // Formato 1: Array de grupos `{ name/label/type, options/values }`
  const looksLikeGroupArray = source.some((entry) => {
    const rec = asRecord(entry);
    return rec && (Array.isArray(rec.options) || Array.isArray(rec.values));
  });

  if (looksLikeGroupArray) {
    const groups: ProductVariationGroup[] = [];
    source.forEach((entry, idx) => {
      const rec = asRecord(entry);
      if (!rec) return;
      const rawList = Array.isArray(rec.options)
        ? rec.options
        : Array.isArray(rec.values)
          ? rec.values
          : [];
      const options = rawList
        .map((item, optIdx) => parseOptionItem(item, optIdx))
        .filter((item): item is ProductVariationOption => item !== null);
      if (options.length === 0) return;

      const label =
        asNonEmptyString(rec.label) ??
        asNonEmptyString(rec.name) ??
        asNonEmptyString(rec.title) ??
        asNonEmptyString(rec.type) ??
        "Opções";

      groups.push({
        id: asNonEmptyString(rec.id) ?? slugifyId(label, `variacao-${idx + 1}`),
        label,
        options,
      });
    });
    return groups;
  }

  // Formatos 2 e 3: Array plano de strings ou objetos de opção
  const flatOptions = source
    .map((item, idx) => parseOptionItem(item, idx))
    .filter((item): item is ProductVariationOption => item !== null);

  if (flatOptions.length === 0) {
    return [];
  }

  return [
    {
      id: "cor-do-filamento",
      label: "Cor do filamento",
      options: flatOptions,
    },
  ];
}

function toCentsFromCurrency(value: unknown): number | undefined {
  const num = asNumber(value);
  if (num === undefined || num < 0) return undefined;
  return Math.round(num * 100);
}

function resolveProductPrices(row: Record<string, unknown>): {
  priceInCents: number;
  originalPriceInCents?: number;
  discountBadge?: string;
} {
  const centsDirect = asNumber(row.price_in_cents);
  const originalCentsDirect = asNumber(row.original_price_in_cents);
  const promoCentsDirect =
    asNumber(row.promo_price_in_cents) ??
    asNumber(row.promotional_price_in_cents);

  const regularPriceCents =
    centsDirect !== undefined
      ? Math.round(centsDirect)
      : (toCentsFromCurrency(row.price) ?? 0);

  const promoPriceCents =
    promoCentsDirect !== undefined
      ? Math.round(promoCentsDirect)
      : (toCentsFromCurrency(row.promo_price) ??
        toCentsFromCurrency(row.promotional_price) ??
        toCentsFromCurrency(row.sale_price) ??
        toCentsFromCurrency(row.discount_price));

  const explicitOriginalCents =
    originalCentsDirect !== undefined
      ? Math.round(originalCentsDirect)
      : (toCentsFromCurrency(row.original_price) ??
        toCentsFromCurrency(row.compare_at_price));

  if (
    promoPriceCents !== undefined &&
    promoPriceCents > 0 &&
    regularPriceCents > promoPriceCents
  ) {
    const pct = Math.round(
      ((regularPriceCents - promoPriceCents) / regularPriceCents) * 100
    );
    return {
      priceInCents: promoPriceCents,
      originalPriceInCents: regularPriceCents,
      discountBadge: pct >= 5 ? `-${pct}%` : "Oferta",
    };
  }

  if (
    explicitOriginalCents !== undefined &&
    explicitOriginalCents > regularPriceCents &&
    regularPriceCents > 0
  ) {
    const pct = Math.round(
      ((explicitOriginalCents - regularPriceCents) / explicitOriginalCents) * 100
    );
    return {
      priceInCents: regularPriceCents,
      originalPriceInCents: explicitOriginalCents,
      discountBadge: pct >= 5 ? `-${pct}%` : "Oferta",
    };
  }

  return { priceInCents: regularPriceCents };
}

function resolveProductImage(row: Record<string, unknown>): string | undefined {
  const direct =
    asNonEmptyString(row.image_url) ??
    asNonEmptyString(row.cover_url) ??
    asNonEmptyString(row.thumbnail_url);
  if (direct) return direct;

  if (Array.isArray(row.images)) {
    for (const entry of row.images) {
      const str = asNonEmptyString(entry);
      if (str) return str;
      const obj = asRecord(entry);
      const nestedUrl = obj ? asNonEmptyString(obj.url) : undefined;
      if (nestedUrl) return nestedUrl;
    }
  }

  return undefined;
}

export function mapStoreSettingsRow(row: unknown): StoreSettings {
  const rec = asRecord(row);
  if (!rec) return DEFAULT_STORE_SETTINGS;

  return {
    id: asNumber(rec.id) ?? 1,
    storeName:
      asNonEmptyString(rec.store_name) ?? DEFAULT_STORE_SETTINGS.storeName,
    whatsappNumber:
      asNonEmptyString(rec.whatsapp_number) ??
      DEFAULT_STORE_SETTINGS.whatsappNumber,
    welcomeMessage:
      asNonEmptyString(rec.welcome_message) ??
      DEFAULT_STORE_SETTINGS.welcomeMessage,
    footerNote:
      asNonEmptyString(rec.footer_note) ?? DEFAULT_STORE_SETTINGS.footerNote,
  };
}

export function mapCategoryRow(
  row: unknown,
  index: number
): CatalogCategory | null {
  const rec = asRecord(row);
  if (!rec) return null;

  const name =
    asNonEmptyString(rec.name) ??
    asNonEmptyString(rec.title);
  if (!name) return null;

  const id =
    rec.id !== undefined && rec.id !== null
      ? String(rec.id)
      : slugifyId(name, `categoria-${index + 1}`);

  return {
    id,
    name,
    slug: asNonEmptyString(rec.slug) ?? slugifyId(name, id),
    displayOrder: asNumber(rec.display_order) ?? index,
  };
}

const BANNER_THEMES: Array<CatalogBanner["theme"]> = [
  "primary",
  "cta",
  "olive",
];

export function mapBannerRow(
  row: unknown,
  index: number
): CatalogBanner | null {
  const rec = asRecord(row);
  if (!rec) return null;

  const id =
    rec.id !== undefined && rec.id !== null
      ? String(rec.id)
      : `banner-${index + 1}`;
  const title =
    asNonEmptyString(rec.title) ??
    asNonEmptyString(rec.name) ??
    "Destaque Poki 3D";
  const imageUrl =
    asNonEmptyString(rec.image_url) ?? asNonEmptyString(rec.mobile_image_url);

  const rawTheme = asNonEmptyString(rec.theme);
  const theme: CatalogBanner["theme"] =
    rawTheme === "primary" || rawTheme === "cta" || rawTheme === "olive"
      ? rawTheme
      : BANNER_THEMES[index % BANNER_THEMES.length];

  return {
    id,
    title,
    subtitle:
      asNonEmptyString(rec.subtitle) ?? asNonEmptyString(rec.description),
    badge: asNonEmptyString(rec.badge) ?? asNonEmptyString(rec.tag),
    imageUrl,
    linkUrl:
      asNonEmptyString(rec.link_url) ??
      asNonEmptyString(rec.cta_url) ??
      asNonEmptyString(rec.url),
    ctaLabel: asNonEmptyString(rec.cta_label) ?? asNonEmptyString(rec.button_text),
    targetCategory: asNonEmptyString(rec.target_category),
    theme,
    displayOrder: asNumber(rec.display_order) ?? index,
  };
}

export function mapProductRow(
  row: unknown,
  index: number,
  categoryMap: Map<string, CatalogCategory>
): CatalogProduct | null {
  const rec = asRecord(row);
  if (!rec) return null;

  const name =
    asNonEmptyString(rec.name) ??
    asNonEmptyString(rec.title);
  if (!name) return null;

  const id =
    rec.id !== undefined && rec.id !== null
      ? String(rec.id)
      : slugifyId(name, `produto-${index + 1}`);

  const categoryId =
    rec.category_id !== undefined && rec.category_id !== null
      ? String(rec.category_id)
      : null;

  const matchedCategory = categoryId ? categoryMap.get(categoryId) : undefined;
  const categoryName =
    matchedCategory?.name ??
    asNonEmptyString(rec.category_name) ??
    asNonEmptyString(rec.category) ??
    "Catálogo";

  const { priceInCents, originalPriceInCents, discountBadge } =
    resolveProductPrices(rec);

  const shortSpec =
    asNonEmptyString(rec.short_spec) ??
    asNonEmptyString(rec.material) ??
    asNonEmptyString(rec.dimensions);

  return {
    id,
    slug: asNonEmptyString(rec.slug) ?? slugifyId(name, id),
    name,
    categoryId,
    categoryName,
    priceInCents,
    originalPriceInCents,
    badge: asNonEmptyString(rec.badge) ?? discountBadge,
    imageUrl: resolveProductImage(rec),
    shortSpec,
    description:
      asNonEmptyString(rec.description) ??
      "Peça produzida em impressão 3D sob demanda pela Poki 3D com acabamento cuidadoso camada por camada.",
    variationGroups: parseProductVariations(rec.variations),
    displayOrder: asNumber(rec.display_order) ?? index,
  };
}
