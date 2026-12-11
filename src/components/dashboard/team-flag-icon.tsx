import Image from "next/image";

type TeamFlagIconProps = {
  src: string;
  label: string;
};

/** P5.8 — 16px rounded team crest from authorized `references/assets` copy. */
export function TeamFlagIcon({ src, label }: TeamFlagIconProps) {
  return (
    <span className="flex size-3.5 items-center justify-center" role="img" aria-label={label}>
      <Image
        src={src}
        alt=""
        width={14}
        height={14}
        className="rounded-sb-full object-cover"
        data-sb="match-team-flag"
      />
    </span>
  );
}