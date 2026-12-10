const WORDS = ["Typeface Design", "Brand Identity", "Custom Lettering", "Editorial Poster", "Packaging", "Experimental Glyphs"];

export const Marquee = () => {
  const row = [...WORDS, ...WORDS];
  return (
    <div className="border-y border-zinc-800 py-6 sm:py-8 overflow-hidden" data-testid="editorial-marquee">
      <div className="marquee-track flex w-max whitespace-nowrap">
        {row.map((w, i) => (
          <span key={i} className="flex items-center font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight">
            <span className={i % 2 ? "text-outline" : "text-zinc-100"}>{w}</span>
            <span className="mx-10 sm:mx-16 inline-block w-3 h-3 bg-[#BBFF00] rotate-45" />
          </span>
        ))}
      </div>
    </div>
  );
};
