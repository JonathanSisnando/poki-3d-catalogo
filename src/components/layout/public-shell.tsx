"use client";

import { usePathname } from "next/navigation";

import { BagDrawer } from "@/components/bag/bag-drawer";
import { Header } from "@/components/layout/header";

interface PublicShellProps {
  footer: React.ReactNode;
  children: React.ReactNode;
}

/**
 * Exibe cabeçalho da loja, sacola e rodapé institucional apenas nas rotas públicas,
 * deixando as rotas `/admin/*` livres para o layout dedicado do WebCMS.
 */
export function PublicShell({ footer, children }: PublicShellProps) {
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith("/admin");

  if (isAdminRoute) {
    return <>{children}</>;
  }

  return (
    <>
      <Header />
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 py-6 sm:px-6 sm:py-8">
        {children}
      </main>
      {footer}
      <BagDrawer />
    </>
  );
}
