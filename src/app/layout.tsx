import type { Metadata, Viewport } from "next";
import { Fredoka, Nunito } from "next/font/google";

import { Footer } from "@/components/layout/footer";
import { PublicShell } from "@/components/layout/public-shell";
import { StoreSettingsProvider } from "@/components/providers/store-settings-provider";
import { getStoreSettings } from "@/lib/supabase/catalog";
import { cn } from "@/lib/utils";

import "./globals.css";

const fredoka = Fredoka({
  subsets: ["latin"],
  variable: "--font-fredoka",
  display: "swap",
});

const nunito = Nunito({
  subsets: ["latin"],
  variable: "--font-nunito",
  display: "swap",
});

const DEFAULT_SITE_TITLE = "Poki 3D — Catálogo Online";
const DEFAULT_SITE_DESCRIPTION =
  "Peças criativas em impressão 3D sob medida. Monte sua sacola e peça pelo WhatsApp.";
const BRAND_LOGO_PATH = "/images/logo-poki3d.png";

function resolveMetadataBase(): URL {
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : "http://localhost:3000");

  try {
    return new URL(siteUrl);
  } catch {
    return new URL("http://localhost:3000");
  }
}

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getStoreSettings();

  return {
    metadataBase: resolveMetadataBase(),
    title: {
      default: DEFAULT_SITE_TITLE,
      template: `%s | ${settings.storeName}`,
    },
    description: DEFAULT_SITE_DESCRIPTION,
    applicationName: settings.storeName,
    icons: {
      icon: [{ url: BRAND_LOGO_PATH, type: "image/png" }],
      shortcut: BRAND_LOGO_PATH,
      apple: [{ url: BRAND_LOGO_PATH, type: "image/png" }],
    },
    openGraph: {
      type: "website",
      locale: "pt_BR",
      siteName: settings.storeName,
      title: DEFAULT_SITE_TITLE,
      description: DEFAULT_SITE_DESCRIPTION,
      images: [
        {
          url: BRAND_LOGO_PATH,
          width: 512,
          height: 504,
          alt: DEFAULT_SITE_TITLE,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: DEFAULT_SITE_TITLE,
      description: DEFAULT_SITE_DESCRIPTION,
      images: [BRAND_LOGO_PATH],
    },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#FDF6EC",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getStoreSettings();

  return (
    <html
      lang="pt-BR"
      className={cn(fredoka.variable, nunito.variable)}
      suppressHydrationWarning
    >
      <body className="flex min-h-dvh flex-col bg-background text-foreground">
        <StoreSettingsProvider settings={settings}>
          <PublicShell footer={<Footer settings={settings} />}>
            {children}
          </PublicShell>
        </StoreSettingsProvider>
      </body>
    </html>
  );
}
