import Image from "next/image";
import { SbButton } from "@/components/ui/sb-button";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { HeroBanner as HeroBannerData, Locale } from "@/types/sportbook";

type HeroBannerProps = {
  locale: Locale;
  hero: HeroBannerData;
  priority?: boolean;
};

export function HeroBanner({ locale, hero, priority = false }: HeroBannerProps) {
  const title = t(locale, hero.titleKey);
  const subtitle = t(locale, hero.subtitleKey);

  return (
    <div
      className={cn(
        "relative flex h-full items-center overflow-hidden rounded-md px-12 py-5 text-surface-main",
        !hero.imageSrc && "bg-page",
      )}
    >
      {hero.imageSrc ? (
        <>
          <Image
            src={hero.imageSrc}
            alt={title}
            fill
            priority={priority}
            sizes="(min-width: 1024px) 1254px, 100vw"
            className="rounded-[inherit] object-cover object-right"
          />
          <span
            aria-hidden
            className="pointer-events-none absolute top-0 right-0 h-full w-full rounded-[inherit]"
            style={{ backgroundImage: "var(--gradient-hero-content-backdrop)" }}
          />
        </>
      ) : null}
      <div className="relative z-[1] flex min-w-0 max-w-lg flex-col items-start">
        <h2 className="m-0 text-[clamp(1.5rem,2vw,1.875rem)] leading-[1.15] font-bold tracking-tight uppercase">
          {title}
        </h2>
        <p className="mt-1.5 mb-0 text-md leading-[1.35] text-surface-main/90">{subtitle}</p>
        <SbButton
          type="button"
          variant="secondary"
          size="md"
          className="mt-3 rounded-md text-sm font-semibold tracking-wide uppercase"
        >
          {t(locale, hero.ctaKey)}
        </SbButton>
      </div>
    </div>
  );
}