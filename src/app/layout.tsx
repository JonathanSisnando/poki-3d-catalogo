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

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getStoreSettings();

  return {
    title: {
      default: `${settings.storeName} | Catálogo de Impressão 3D`,
      template: `%s | ${settings.storeName}`,
    },
    description:
      "Catálogo mobile-first da Poki 3D: conheça nossas peças em impressão 3D personalizadas e monte sua sacola para atendimento rápido via WhatsApp.",
    applicationName: settings.storeName,
    icons: {
      icon: "/images/logo-poki3d.png",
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
