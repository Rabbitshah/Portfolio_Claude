import type { Shot } from "../../../content/shots";

// Small pre-sized webp files, so the image optimiser is not needed.
export function ShotImage({
  shot,
  className,
}: {
  shot: Shot;
  className?: string;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={shot.src}
      alt={shot.alt}
      width={960}
      height={600}
      loading="lazy"
      decoding="async"
      className={className}
    />
  );
}
