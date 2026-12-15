export function CatalogSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Carregando catálogo da Poki 3D"
      className="flex flex-col gap-5 sm:gap-7"
    >
      {/* Skeleton do carrossel de banners */}
      <div className="space-y-2.5">
        <div className="h-[156px] w-full animate-pulse rounded-sticker border-2 border-brand-cream bg-brand-cream/60 sm:h-[192px]" />
        <div className="flex items-center justify-center gap-1.5">
          <div className="h-2 w-6 animate-pulse rounded-full bg-brand-border" />
          <div className="h-2 w-2 animate-pulse rounded-full bg-brand-cream" />
          <div className="h-2 w-2 animate-pulse rounded-full bg-brand-cream" />
        </div>
      </div>

      {/* Skeleton da barra de categorias */}
      <div className="space-y-3">
        <div className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:px-0">
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="h-9 w-24 shrink-0 animate-pulse rounded-full bg-brand-cream/75"
            />
          ))}
        </div>

        {/* Skeleton do título e contador */}
        <div className="flex items-baseline justify-between gap-2 pt-0.5">
          <div className="h-6 w-40 animate-pulse rounded-xl bg-brand-cream/80" />
          <div className="h-4 w-24 animate-pulse rounded-lg bg-brand-cream/65" />
        </div>

        {/* Skeleton da grade 2 colunas no mobile */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="flex flex-col rounded-[20px] border-2 border-brand-cream bg-card p-2.5 shadow-poki-sm"
            >
              <div className="aspect-square w-full animate-pulse rounded-2xl bg-brand-cream/65" />
              <div className="mt-2.5 space-y-2">
                <div className="h-3 w-16 animate-pulse rounded-full bg-brand-cream/70" />
                <div className="space-y-1.5">
                  <div className="h-3.5 w-full animate-pulse rounded-md bg-brand-cream/80" />
                  <div className="h-3.5 w-3/4 animate-pulse rounded-md bg-brand-cream/70" />
                </div>
                <div className="pt-1">
                  <div className="h-5 w-20 animate-pulse rounded-md bg-brand-cream/85" />
                </div>
                <div className="h-9 w-full animate-pulse rounded-xl bg-brand-cream/80" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
