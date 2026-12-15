"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Gamepad2,
  Heart,
  Sparkles,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { type CatalogBanner } from "@/types/catalog";

interface PromoBannerCarouselProps {
  banners: CatalogBanner[];
  onSelectCategory?: (category: string) => void;
}

const THEME_STYLES: Record<
  CatalogBanner["theme"],
  {
    container: string;
    badge: string;
    title: string;
    subtitle: string;
    cta: string;
    orb: string;
  }
> = {
  primary: {
    container:
      "bg-gradient-to-br from-[#813410] via-[#913D15] to-[#69270A] border-[#A35124]/60 text-white",
    badge: "bg-brand-cta text-brand-text",
    title: "text-white",
    subtitle: "text-brand-cream/90",
    cta: "bg-card text-brand-primary hover:bg-brand-cream",
    orb: "bg-brand-gold/20",
  },
  cta: {
    container:
      "bg-gradient-to-br from-[#F69002] via-[#F28204] to-[#DA510A] border-[#F8BA2E]/70 text-brand-text",
    badge: "bg-brand-text text-brand-cream",
    title: "text-brand-text",
    subtitle: "text-brand-text/85",
    cta: "bg-brand-text text-white hover:bg-brand-primaryDark",
    orb: "bg-white/20",
  },
  olive: {
    container:
      "bg-gradient-to-br from-[#787130] via-[#918A45] to-[#6B6420] border-[#B2AA62]/60 text-white",
    badge: "bg-brand-cream text-brand-primary",
    title: "text-white",
    subtitle: "text-white/90",
    cta: "bg-brand-cream text-brand-text hover:bg-white",
    orb: "bg-brand-gold/20",
  },
};

function BannerIcon({ theme }: { theme: CatalogBanner["theme"] }) {
  if (theme === "cta") {
    return (
      <Gamepad2 className="h-14 w-14 sm:h-16 sm:w-16" aria-hidden="true" />
    );
  }
  if (theme === "olive") {
    return <Heart className="h-14 w-14 sm:h-16 sm:w-16" aria-hidden="true" />;
  }
  return <Sparkles className="h-14 w-14 sm:h-16 sm:w-16" aria-hidden="true" />;
}

export function PromoBannerCarousel({
  banners,
  onSelectCategory,
}: PromoBannerCarouselProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const scrollToIndex = useCallback(
    (index: number) => {
      const container = scrollRef.current;
      if (!container || banners.length === 0) return;
      const safeIndex = (index + banners.length) % banners.length;
      const slideWidth = container.clientWidth;
      container.scrollTo({
        left: safeIndex * slideWidth,
        behavior: "smooth",
      });
      setActiveIndex(safeIndex);
    },
    [banners.length]
  );

  const handleScroll = useCallback(() => {
    const container = scrollRef.current;
    if (!container || container.clientWidth === 0 || banners.length === 0) {
      return;
    }
    const index = Math.round(container.scrollLeft / container.clientWidth);
    setActiveIndex(Math.max(0, Math.min(index, banners.length - 1)));
  }, [banners.length]);

  useEffect(() => {
    if (isPaused || banners.length <= 1) return;
    const timer = window.setInterval(() => {
      scrollToIndex(activeIndex + 1);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [activeIndex, banners.length, isPaused, scrollToIndex]);

  // Estado vazio amigável quando ainda não houver banners cadastrados
  if (banners.length === 0) {
    return (
      <section aria-label="Destaques da loja" className="w-full">
        <div className="flex items-center gap-3.5 rounded-sticker border-2 border-brand-cream bg-card px-5 py-4 shadow-poki-sm sm:px-6 sm:py-5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-cream text-brand-primary">
            <Sparkles className="h-5 w-5 text-brand-cta" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="font-display text-sm font-bold text-brand-primary sm:text-base">
              Novidades e promoções em breve
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-brand-textMuted sm:text-sm">
              Ainda não há banners promocionais ativos. Explore nossas peças 3D
              abaixo ou fale conosco pelo WhatsApp.
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label="Destaques promocionais da Poki 3D"
      className="relative w-full"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={() => setIsPaused(true)}
    >
      <div className="relative overflow-hidden rounded-sticker shadow-poki-card">
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="no-scrollbar flex w-full snap-x snap-mandatory overflow-x-auto scroll-smooth"
        >
          {banners.map((banner) => {
            const styles = THEME_STYLES[banner.theme];
            const hasImage = Boolean(banner.imageUrl);

            return (
              <div key={banner.id} className="w-full shrink-0 snap-center">
                <div
                  className={cn(
                    "relative flex min-h-[156px] flex-col justify-between overflow-hidden rounded-sticker border-2 px-5 py-4 sm:min-h-[192px] sm:px-7 sm:py-6",
                    hasImage
                      ? "border-brand-cream bg-brand-text text-white"
                      : styles.container
                  )}
                >
                  {hasImage && banner.imageUrl ? (
                    <>
                      <Image
                        src={banner.imageUrl}
                        alt={banner.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 960px"
                        className="object-cover"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#3A1D04]/85 via-[#3A1D04]/55 to-[#3A1D04]/20"
                      />
                    </>
                  ) : (
                    <>
                      <div
                        aria-hidden="true"
                        className={cn(
                          "pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full blur-2xl sm:h-44 sm:w-44",
                          styles.orb
                        )}
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute bottom-3 right-4 opacity-15 sm:bottom-5 sm:right-8"
                      >
                        <BannerIcon theme={banner.theme} />
                      </div>
                    </>
                  )}

                  <div className="relative z-10 max-w-[85%] space-y-1.5 sm:max-w-[70%]">
                    {banner.badge && (
                      <span
                        className={cn(
                          "inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wide",
                          hasImage
                            ? "bg-brand-cta text-brand-text"
                            : styles.badge
                        )}
                      >
                        {banner.badge}
                      </span>
                    )}
                    <h2
                      className={cn(
                        "font-display text-lg font-bold leading-tight sm:text-2xl",
                        hasImage ? "text-white" : styles.title
                      )}
                    >
                      {banner.title}
                    </h2>
                    {banner.subtitle && (
                      <p
                        className={cn(
                          "text-xs font-medium leading-snug sm:text-sm",
                          hasImage ? "text-brand-cream/95" : styles.subtitle
                        )}
                      >
                        {banner.subtitle}
                      </p>
                    )}
                  </div>

                  {(banner.linkUrl || banner.targetCategory) && (
                    <div className="relative z-10 mt-3">
                      {banner.linkUrl ? (
                        <a
                          href={banner.linkUrl}
                          target={
                            banner.linkUrl.startsWith("http")
                              ? "_blank"
                              : undefined
                          }
                          rel={
                            banner.linkUrl.startsWith("http")
                              ? "noopener noreferrer"
                              : undefined
                          }
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold shadow-poki-sm transition-transform active:scale-95",
                            hasImage
                              ? "bg-brand-cta text-brand-text hover:bg-brand-gold"
                              : styles.cta
                          )}
                        >
                          <span>{banner.ctaLabel || "Saiba mais"}</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            banner.targetCategory &&
                            onSelectCategory?.(banner.targetCategory)
                          }
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold shadow-poki-sm transition-transform active:scale-95",
                            hasImage
                              ? "bg-brand-cta text-brand-text hover:bg-brand-gold"
                              : styles.cta
                          )}
                        >
                          <span>{banner.ctaLabel || "Ver peças"}</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Setas discretas no desktop */}
        {banners.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => scrollToIndex(activeIndex - 1)}
              aria-label="Banner anterior"
              className="hidden sm:flex absolute left-3 top-1/2 z-20 h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-brand-cream/80 bg-card/90 text-brand-primary shadow-poki-sm backdrop-blur-sm transition hover:bg-card"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollToIndex(activeIndex + 1)}
              aria-label="Próximo banner"
              className="hidden sm:flex absolute right-3 top-1/2 z-20 h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-brand-cream/80 bg-card/90 text-brand-primary shadow-poki-sm backdrop-blur-sm transition hover:bg-card"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      {/* Indicadores de página */}
      {banners.length > 1 && (
        <div
          className="mt-2.5 flex items-center justify-center gap-1.5"
          role="tablist"
          aria-label="Selecionar destaque"
        >
          {banners.map((banner, index) => {
            const isActive = index === activeIndex;
            return (
              <button
                key={banner.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Ir para banner ${index + 1}: ${banner.title}`}
                onClick={() => scrollToIndex(index)}
                className={cn(
                  "h-2 rounded-full transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isActive
                    ? "w-6 bg-brand-primary"
                    : "w-2 bg-brand-border hover:bg-brand-primary/50"
                )}
              />
            );
          })}
        </div>
      )}
    </section>
  );
}
