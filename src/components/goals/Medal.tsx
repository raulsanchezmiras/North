export function Medal({
  src,
  alt,
  size = 64,
  active,
  forceColor = false,
  className = "",
}: {
  src: string;
  alt: string;
  size?: number;
  active: boolean;
  forceColor?: boolean;
  className?: string;
}) {
  const isColor = forceColor || active;
  return (
    <img
      src={src}
      alt={alt}
      width={size}
      height={size}
      loading="lazy"
      className={`select-none transition-all duration-700 ease-out ${className}`}
      style={{
        width: size,
        height: size,
        filter: isColor
  ? "drop-shadow(0 6px 14px rgba(70,110,220,0.22))"
  : "grayscale(1) brightness(0.95)",
opacity: isColor ? 1 : 0.3,
      }}
      draggable={false}
    />
  );
}
