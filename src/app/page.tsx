import { Suspense } from "react";

import { CatalogShowcase } from "@/components/catalog/catalog-showcase";
import { CatalogSkeleton } from "@/components/catalog/catalog-skeleton";
import { getStorefrontCatalogData } from "@/lib/supabase/catalog";

export const dynamic = "force-dynamic";

async function StorefrontCatalogContent() {
  const catalogData = await getStorefrontCatalogData();
  return <CatalogShowcase initialData={catalogData} />;
}

export default function HomePage() {
  return (
    <Suspense fallback={<CatalogSkeleton />}>
      <StorefrontCatalogContent />
    </Suspense>
  );
}
