import Image from "next/image";
import { Heart, MessageCircle, Sparkles } from "lucide-react";

import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { type StoreSettings } from "@/types/catalog";

interface FooterProps {
  settings: StoreSettings;
}

export function Footer({ settings }: FooterProps) {
  const currentYear = new Date().getFullYear();
  const whatsappHref = buildWhatsAppUrl(
    settings.whatsappNumber,
    settings.welcomeMessage
  );

  return (
    <footer className="mt-auto w-full border-t-2 border-brand-cream bg-card/85 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-8 text-foreground">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 sm:px-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          {/* Bloco institucional da marca */}
          <div className="flex flex-col gap-2.5 sm:max-w-sm">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-brand-cream bg-background p-1 shadow-poki-sm">
                <Image
                  src="/images/logo-poki3d.png"
                  alt={`Logo ${settings.storeName}`}
                  width={36}
                  height={36}
                  className="h-full w-full object-contain"
                />
              </div>
              <div>
                <p className="font-display text-lg font-bold leading-none text-brand-primary">
                  {settings.storeName}
                </p>
                <p className="mt-0.5 text-xs font-semibold text-brand-secondaryDark">
                  Ateliê de Impressão 3D
                </p>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-brand-textMuted">
              {settings.footerNote}
            </p>
          </div>

          {/* Bloco de atendimento institucional */}
          <div className="flex flex-col gap-3 rounded-2xl border-2 border-brand-cream bg-background/80 p-4 sm:min-w-[260px]">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-primary">
              <Sparkles className="h-3.5 w-3.5 text-brand-cta" aria-hidden="true" />
              <span>Atendimento direto</span>
            </div>

            <p className="text-xs leading-relaxed text-brand-textMuted">
              Sem cadastro e sem complicação: tire dúvidas sobre filamentos,
              prazos e personalizações falando com a nossa equipe.
            </p>

            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-brand-primary px-4 text-xs font-bold text-primary-foreground shadow-poki-sm transition-colors hover:bg-brand-primaryDark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>Falar no WhatsApp</span>
            </a>
          </div>
        </div>

        {/* Barra inferior de direitos autorais */}
        <div className="flex flex-col items-center justify-between gap-2 border-t border-brand-border/70 pt-4 text-center text-xs text-brand-textMuted sm:flex-row sm:text-left">
          <p>
            © {currentYear} {settings.storeName}. Todos os direitos reservados.
          </p>
          <p className="inline-flex items-center gap-1.5 font-medium">
            <span>Feito camada por camada com</span>
            <Heart
              className="h-3.5 w-3.5 fill-brand-secondary text-brand-secondaryDark"
              aria-hidden="true"
            />
            <span>pela {settings.storeName}</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
