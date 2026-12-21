import Image from "next/image";
import { SbButton } from "@/components/ui/sb-button";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { HeroBanner as HeroBannerData, Locale } from "@/types/sportbook";

const HERO_GRADIENT_VAR: Record<HeroBannerData["variant"], string> = {
  brand: "var(--gradient-hero-brand)",
  live: "var(--gradient-hero-live)",
};

const slideBrandAfter = cn(
  "after:pointer-events-none after:absolute after:right-[-8%] after:top-[-20%]",
  "after:h-[140%] after:w-[52%] after:-skew-x-12",
  "after:bg-[var(--gradient-hero-brand-shine)]",
);

type HeroBannerSlideProps = {
  locale: Locale;
  hero: HeroBannerData;
};

export function HeroBannerSlide({ locale, hero }: HeroBannerSlideProps) {
  const title = t(locale, hero.titleKey);
  const subtitle = t(locale, hero.subtitleKey);

  if (hero.imageSrc) {
    return (
      <div className="relative flex h-full overflow-hidden rounded-md p-0 text-surface-main">
        <Image
          src={hero.imageSrc}
          alt=""
          fill
          priority
          sizes="(min-width: 1024px) 1254px, 100vw"
          className="rounded-[inherit] object-cover object-center"
        />
        <p className="sr-only" data-ui="hero-a11y">
          <span data-ui="hero-a11y-title">{title}</span>
          <span>{subtitle}</span>
        </p>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative flex h-full items-center overflow-hidden rounded-md px-12 py-5 text-surface-main",
        hero.variant === "brand" && slideBrandAfter,
      )}
      style={{ background: HERO_GRADIENT_VAR[hero.variant] }}
    >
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