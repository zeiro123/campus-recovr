// Brand mark: a recovery ring (open circle with a centred item dot) knocked out
// of a solid tile. Vector, so it is crisp at any size and needs no background
// removal. Colours come from theme tokens, so it flips with light and dark.
type Props = {
  size?: number;
  className?: string;
  label?: string;
};

const LogoMark = ({ size = 36, className = "", label }: Props) => {
  const glyph = Math.round(size * 0.68);

  return (
    <span
      className={`grid shrink-0 place-items-center rounded-lg bg-ink text-canvas ${className}`}
      style={{ width: size, height: size }}
      aria-hidden={label ? undefined : true}
      aria-label={label}
      role={label ? "img" : undefined}
    >
      <svg
        viewBox="0 0 32 32"
        width={glyph}
        height={glyph}
        fill="none"
        aria-hidden="true"
      >
        <circle
          cx="16"
          cy="16"
          r="7.9"
          stroke="currentColor"
          strokeWidth="3.4"
        />
        <circle cx="16" cy="16" r="2.6" className="fill-accent" />
      </svg>
    </span>
  );
};

export default LogoMark;
