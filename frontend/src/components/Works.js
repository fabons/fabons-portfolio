import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { Reveal, Eyebrow, EASE } from "@/components/Reveal";
import { WorkModal } from "@/components/WorkModal";
import { imgSrc } from "@/lib/api";

const FILTERS = ["Semua", "Typeface", "Branding", "Poster", "Packaging", "Illustration"];
// 6-slot pattern that tiles a 12-col grid with no gaps
const SPANS = [
  "lg:col-span-7 lg:row-span-2",
  "lg:col-span-5",
  "lg:col-span-5",
  "lg:col-span-4",
  "lg:col-span-4",
  "lg:col-span-4",
];

const Card = ({ w, i, onOpen }) => (
  <motion.button layout initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }}
    transition={{ duration: 0.7, ease: EASE, delay: (i % 6) * 0.06 }}
    onClick={() => onOpen(w)} data-testid={`work-card-${w.id}`}
    className={`group relative text-left overflow-hidden rounded-sm border border-zinc-800 hover:border-[#BBFF00]/70 bg-[#16161A] transition-colors duration-300 aspect-[4/3] lg:aspect-auto md:col-span-1 ${SPANS[i % 6]}`}>
    {w.image_url && (
      <img src={imgSrc(w.image_url)} alt={w.title} loading="lazy"
        className="absolute inset-0 w-full h-full object-cover grayscale-[35%] group-hover:grayscale-0 group-hover:scale-[1.04] transition-[transform,filter] duration-700" />
    )}
    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
    <div className="absolute top-4 left-4 font-mono text-[11px] tracking-[0.2em] uppercase bg-black/60 backdrop-blur px-2.5 py-1 rounded-full text-zinc-200">
      {String(i + 1).padStart(2, "0")} — {w.category}
    </div>
    <div className="absolute left-5 right-5 bottom-5 flex items-end justify-between gap-4">
      <div>
        <h3 className="font-display text-xl sm:text-2xl font-bold leading-tight">{w.title}</h3>
        <p className="font-mono text-xs text-zinc-400 mt-1">{[w.client, w.year].filter(Boolean).join(" · ")}</p>
      </div>
      <span className="shrink-0 grid place-items-center w-10 h-10 rounded-full bg-white text-black translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-[transform,opacity] duration-300">
        <ArrowUpRight className="w-4 h-4" />
      </span>
    </div>
  </motion.button>
);

export const Works = ({ works }) => {
  const [filter, setFilter] = useState("Semua");
  const [active, setActive] = useState(null);
  const list = useMemo(() => (filter === "Semua" ? works : works.filter((w) => w.category === filter)), [works, filter]);
  const filters = FILTERS.filter((f) => f === "Semua" || works.some((w) => w.category === f));

  return (
    <section id="works" className="py-24 sm:py-32 lg:py-40" data-testid="works-section">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8">
        <Reveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-14">
          <div>
            <Eyebrow n="01">Selected Works</Eyebrow>
            <h2 className="mt-6 font-display text-5xl sm:text-7xl lg:text-8xl font-extrabold uppercase tracking-tighter leading-[0.9]">
              Karya<span className="text-[#BBFF00]">.</span>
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
          <p className="text-zinc-400 font-mono text-sm" data-testid="works-empty">Belum ada karya di kategori ini.</p>
        ) : (
          <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 lg:auto-rows-[300px] gap-4 sm:gap-6 lg:grid-flow-dense">
            <AnimatePresence>
              {list.map((w, i) => <Card key={w.id} w={w} i={i} onOpen={setActive} />)}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
      <WorkModal work={active} onClose={() => setActive(null)} />
    </section>
  );
};
