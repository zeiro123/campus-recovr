// "Powered by Young and Dynamic UZ" credit: a continuously rotating
// color-wheel mark with typewriter text, floating on the home page.
const PoweredBy = () => {
  return (
    <div
      className="fixed right-4 top-20 z-40 flex items-center gap-3 rounded-xl border border-line bg-surface/95 px-3.5 py-2 shadow-pop backdrop-blur"
      aria-label="Powered by Young and Dynamic UZ"
    >
      <img
        src="/young-dynamic.png"
        alt="Young and Dynamic UZ"
        className="animate-wheel h-10 w-10"
      />
      <span className="typewriter text-xs font-semibold text-ink-dim sm:text-[13px]">
        Powered by Young and Dynamic UZ
      </span>
    </div>
  );
};

export default PoweredBy;
