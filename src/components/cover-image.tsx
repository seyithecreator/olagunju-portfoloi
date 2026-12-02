import Image from "next/image";

/** Supabase-hosted images go through Next's optimiser; any other host is shown as-is. */
function isOptimisable(src: string) {
  try {
    return new URL(src).hostname.endsWith(".supabase.co");
  } catch {
    return false;
  }
}

export function CoverImage({
  src,
  alt,
  sizes,
  priority = false,
  className,
  fit = "cover",
}: {
  src: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
  fit?: "cover" | "contain";
}) {
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      unoptimized={!isOptimisable(src)}
      className={className}
      style={{ objectFit: fit }}
    />
  );
}
