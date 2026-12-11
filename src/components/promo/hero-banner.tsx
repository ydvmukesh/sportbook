import Image from "next/image";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { HeroBanner as HeroBannerData, Locale } from "@/types/sportbook";

const HERO_GRADIENTS: Record<HeroBannerData["variant"], string> = {
  brand:
    "linear-gradient(105deg, #0a0a0a 0%, #0a0a0a 42%, #0d1b3d 62%, #1a4fa8 78%, #2bc4f5 100%)",
  live: "linear-gradient(105deg, #1a0a0a 0%, #8b1c1c 48%, #e53935 100%)",
};

const slideBrandAfter = cn(
  "after:pointer-events-none after:absolute after:right-[-8%] after:top-[-20%]",
  "after:h-[140%] after:w-[52%] after:-skew-x-12",
  "after:bg-[linear-gradient(125deg,transparent_30%,rgb(43_196_245/35%)_45%,rgb(26_79_168/55%)_60%,transparent_72%)]",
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
      <div className="relative flex h-full overflow-hidden rounded-sb-md p-0 text-white">
        <Image
          src={hero.imageSrc}
          alt=""
          fill
          priority
          sizes="(min-width: 1024px) 1254px, 100vw"
          className="rounded-[inherit] object-cover object-center"
        />
        <p className="sr-only" data-sb="hero-a11y">
          <span data-sb="hero-a11y-title">{title}</span>
          <span>{subtitle}</span>
        </p>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative flex h-full items-center justify-between gap-sb-4 overflow-hidden rounded-sb-md p-sb-4 px-sb-5 text-white",
        hero.variant === "brand" && slideBrandAfter,
      )}
      style={{ background: HERO_GRADIENTS[hero.variant] }}
    >
      <div className="relative z-[1] min-w-0 flex-1">
        <p className="text-sb-xs font-bold leading-[1.2] tracking-[0.06em] uppercase opacity-92">
          {t(locale, "hero.sponsoredLabel")}
        </p>
        <h2 className="mt-sb-1 text-[clamp(1.125rem,1.6vw,1.5rem)] leading-[1.15] font-bold uppercase">
          {title}
        </h2>
        <p className="mt-sb-1 max-w-md text-sb-sm leading-[1.3] opacity-92">{subtitle}</p>
      </div>
      <div className="relative z-[1] shrink-0">
        <button
          type="button"
          className={cn(
            "cursor-pointer border-0 bg-sb-accent-cta px-[1.15rem] py-[0.55rem]",
            "text-sb-xs leading-[1.2] font-bold tracking-[0.04em] text-white uppercase",
            "rounded-sb-full shadow-[0_2px_6px_rgb(0_0_0/20%)]",
            "hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white",
          )}
        >
          {t(locale, hero.ctaKey)}
        </button>
      </div>
    </div>
  );
}