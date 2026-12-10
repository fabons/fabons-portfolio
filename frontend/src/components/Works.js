import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { Reveal, Eyebrow, EASE } from "@/components/Reveal";
import { WorkModal } from "@/components/WorkModal";
import { CoverImg } from "@/components/CoverImg";
import { Countdown, saleActive } from "@/components/Countdown";

const FILTERS = ["All", "Typeface", "Branding", "Poster", "Packaging", "Illustration"];
// 6-slot pattern that tiles a 12-col grid with no gaps
const SPANS = [
  "lg:col-span-7 lg:row-span-2",
  "lg:col-span-5",
  "lg:col-span-5",
  "lg:col-span-4",
  "lg:col-span-4",
  "lg:col-span-4",
];

const LAST_FIX = { 0: "lg:col-span-12 lg:row-span-2", 1: "lg:col-span-5 lg:row-span-2", 3: "lg:col-span-12", 4: "lg:col-span-8" };

const Card = ({ w, i, last, onOpen }) => (
  <motion.button layout initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }}
    transition={{ duration: 0.7, ease: EASE, delay: (i % 6) * 0.06 }}
    onClick={() => onOpen(w)} data-testid={`work-card-${w.id}`}
    className={`group relative text-left overflow-hidden rounded-sm border border-zinc-800 hover:border-[#BBFF00]/70 bg-[#16161A] transition-colors duration-300 aspect-[16/10] lg:aspect-auto md:col-span-1 ${last && LAST_FIX[i % 6] ? LAST_FIX[i % 6] : SPANS[i % 6]}`}>
    {w.image_url && (
      <CoverImg src={w.image_url} alt={w.title}
        className="group-hover:scale-[1.04] transition-transform duration-700" />
    )}
    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
    <div className="absolute top-4 left-4 font-mono text-[11px] tracking-[0.2em] uppercase bg-black/60 backdrop-blur px-2.5 py-1 rounded-full text-zinc-200">
      {String(i + 1).padStart(2, "0")} — {w.category}{w.gallery?.length ? <span className="hidden xl:inline">{` · ${w.gallery.length + 1} previews`}</span> : ""}
    </div>
    {(w.price || saleActive(w)) && (
      <div className="absolute top-4 right-4 flex flex-col items-end sm:flex-row gap-1.5">
        {saleActive(w) && (
          <span className="font-mono text-[11px] tracking-[0.15em] uppercase bg-[#FF2D55] text-white font-bold px-2.5 py-1 rounded-full" data-testid={`work-discount-${w.id}`}>{w.discount}</span>
        )}
        {w.price && (
          <span className="font-mono text-[11px] tracking-[0.15em] uppercase bg-[#BBFF00] text-black font-bold px-2.5 py-1 rounded-full" data-testid={`work-price-${w.id}`}>From {w.price}</span>
        )}
        <Countdown end={w.discount_ends} compact testId={`work-countdown-${w.id}`}
          className="font-mono text-[11px] tracking-[0.1em] uppercase bg-black/70 backdrop-blur text-white px-2.5 py-1 rounded-full sm:hidden" />
      </div>
    )}
    <div className="absolute left-5 right-5 bottom-5 flex items-end justify-between gap-4">
      <div>
        <h3 className="font-display text-xl sm:text-2xl font-bold leading-tight">{w.title}</h3>
        <p className="font-mono text-xs text-zinc-400 mt-1">{[w.client, w.year].filter(Boolean).join(" · ")}</p>
        <Countdown end={w.discount_ends} compact className="hidden sm:inline-block mt-2 font-mono text-[11px] tracking-[0.1em] uppercase text-[#FF6B85]" />
      </div>
      <span className="shrink-0 grid place-items-center w-10 h-10 rounded-full bg-white text-black translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-[transform,opacity] duration-300">
        <ArrowUpRight className="w-4 h-4" />
      </span>
    </div>
  </motion.button>
);

export const Works = ({ works }) => {
  const [filter, setFilter] = useState("All");
  const [active, setActive] = useState(null);
  const list = useMemo(() => (filter === "All" ? works : works.filter((w) => w.category === filter)), [works, filter]);
  const filters = FILTERS.filter((f) => f === "All" || works.some((w) => w.category === f));

  return (
    <section id="works" className="py-24 sm:py-32 lg:py-40" data-testid="works-section">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8">
        <Reveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-14">
          <div>
            <Eyebrow n="01">Selected Works</Eyebrow>
            <h2 className="mt-6 font-display text-5xl sm:text-7xl lg:text-8xl font-extrabold uppercase tracking-tighter leading-[0.9]">
              Works<span className="text-[#BBFF00]">.</span>
            </h2>
          </div>
          <div className="flex flex-wrap gap-2" data-testid="works-filter">
            {filters.map((f) => (
              <button key={f} onClick={() => setFilter(f)} data-testid={`filter-${f.toLowerCase()}`}
                className={`rounded-full px-4 py-2 font-mono text-xs uppercase tracking-[0.15em] border transition-colors duration-200 ${filter === f ? "bg-white text-black border-white" : "border-zinc-700 text-zinc-300 hover:border-zinc-400"}`}>
                {f}
              </button>
            ))}
          </div>
        </Reveal>
        {list.length === 0 ? (
          <p className="text-zinc-400 font-mono text-sm" data-testid="works-empty">No works in this category yet.</p>
        ) : (
          <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 lg:auto-rows-[300px] gap-4 sm:gap-6 lg:grid-flow-dense">
            <AnimatePresence>
              {list.map((w, i) => <Card key={w.id} w={w} i={i} last={i === list.length - 1} onOpen={setActive} />)}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
      <WorkModal work={active} onClose={() => setActive(null)} />
    </section>
  );
};
