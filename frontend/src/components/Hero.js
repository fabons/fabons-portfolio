import { useEffect, useState } from "react";
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform, useScroll } from "framer-motion";
import { ArrowDownRight } from "lucide-react";
import { EASE } from "@/components/Reveal";
import { CoverImg } from "@/components/CoverImg";
import { saleActive } from "@/components/Countdown";

const LINES = [
  { t: "Shaping", c: "" },
  { t: "letters &", c: "italic font-medium text-[#BBFF00] pl-[8vw]" },
  { t: "visual noise.", c: "" },
];

const TiltCard = ({ works }) => {
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = works.length;
  useEffect(() => {
    if (count < 2 || paused) return undefined;
    const t = setInterval(() => setIdx((i) => (i + 1) % count), 4000);
    return () => clearInterval(t);
  }, [count, paused]);
  const work = works[idx % (count || 1)];
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [12, -12]), { stiffness: 120, damping: 14 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-14, 14]), { stiffness: 120, damping: 14 });
  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  const reset = () => { mx.set(0); my.set(0); setPaused(false); };
  return (
    <div style={{ perspective: 1100 }} onMouseMove={onMove} onMouseEnter={() => setPaused(true)} onMouseLeave={reset} className="w-full">
      <motion.a href="#works" data-testid="hero-featured-card"
        initial={{ opacity: 0, scale: 0.9, rotate: -4 }} animate={{ opacity: 1, scale: 1, rotate: 0 }}
        transition={{ duration: 1.4, ease: EASE, delay: 0.7 }}
        style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
        className="relative block aspect-[4/3] rounded-sm overflow-hidden border border-zinc-800 bg-[#16161A] shadow-[0_40px_120px_-30px_rgba(187,255,0,0.22)]">
        <AnimatePresence initial={false}>
          {work?.image_url && (
            <motion.div key={work.id} className="absolute inset-0" initial={{ opacity: 0, scale: 1.08 }} animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }} transition={{ duration: 1.1, ease: EASE }}>
              <CoverImg src={work.image_url} alt={work.title} />
            </motion.div>
          )}
        </AnimatePresence>
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
        {saleActive(work) && (
          <span className="absolute top-4 right-4 font-mono text-[11px] font-bold tracking-[0.15em] uppercase bg-[#BBFF00] text-black px-2.5 py-1 rounded-full" data-testid="hero-discount">{work.discount}</span>
        )}
        <div style={{ transform: "translateZ(60px)" }} className="absolute left-5 right-5 bottom-5 flex items-end justify-between">
          <div>
            <p className="font-mono text-[11px] tracking-[0.25em] uppercase text-[#BBFF00]">Featured {count > 1 && `· ${String(idx + 1).padStart(2, "0")}/${String(count).padStart(2, "0")}`}</p>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.p key={work?.id || "none"} initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -24, opacity: 0 }}
                transition={{ duration: 0.6, ease: EASE }} className="font-display text-2xl font-bold leading-tight" data-testid="hero-featured-title">
                {work?.title || "Latest Work"}
              </motion.p>
            </AnimatePresence>
          </div>
          {count > 1 && (
            <div className="flex gap-1.5" data-testid="hero-featured-dots">
              {works.map((w, i) => (
                <button key={w.id} onClick={(e) => { e.preventDefault(); setIdx(i); }} aria-label={`Show ${w.title}`} data-testid={`hero-dot-${i}`}
                  className={`h-1.5 rounded-full transition-[width,background-color] duration-500 ${i === idx ? "w-6 bg-[#BBFF00]" : "w-1.5 bg-zinc-500"}`} />
              ))}
            </div>
          )}
        </div>
      </motion.a>
    </div>
  );
};

export const Hero = ({ featured = [] }) => {
  const { scrollY } = useScroll();
  const yTitle = useTransform(scrollY, [0, 800], [0, -140]);
  const yCard = useTransform(scrollY, [0, 800], [0, 120]);
  return (
    <section id="top" className="relative min-h-screen pt-28 sm:pt-32 pb-16 overflow-hidden" data-testid="hero-section">
      <div className="absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full bg-[#BBFF00]/10 blur-[140px] pointer-events-none" />
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 grid lg:grid-cols-12 gap-10 items-end">
        <motion.div style={{ y: yTitle }} className="lg:col-span-8 min-w-0">
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
            className="font-mono text-xs tracking-[0.25em] uppercase text-zinc-400 mb-8">
            <span className="text-[#BBFF00]">●</span> Graphic Designer & Typeface Designer — Indonesia
          </motion.p>
          <h1 className="font-display font-extrabold uppercase tracking-tighter leading-[0.88] text-[clamp(2.6rem,8.4vw,9rem)]" data-testid="hero-title">
            {LINES.map((l, i) => (
              <span key={l.t} className="block overflow-hidden pb-[0.06em]">
                <motion.span className={`block ${l.c}`} initial={{ y: "110%" }} animate={{ y: "0%" }}
                  transition={{ duration: 1.1, ease: EASE, delay: 0.15 + i * 0.14 }}>
                  {l.t}
                </motion.span>
              </span>
            ))}
          </h1>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease: EASE, delay: 0.9 }}
            className="mt-10 flex flex-col sm:flex-row sm:items-center gap-6 sm:gap-10">
            <p className="max-w-md text-zinc-400 text-sm sm:text-base leading-relaxed">
              I'm <span className="text-white font-semibold">Fabons</span> — I design typefaces, brand identities, posters and packaging that speak up before they're read.
            </p>
            <a href="#works" data-testid="hero-see-works-button"
              className="group inline-flex items-center gap-3 self-start rounded-full border border-zinc-700 hover:border-[#BBFF00] px-6 py-3 font-mono text-xs uppercase tracking-[0.2em] transition-colors duration-300">
              See Works
              <ArrowDownRight className="w-4 h-4 transition-transform duration-300 group-hover:rotate-[-45deg]" />
            </a>
          </motion.div>
        </motion.div>
        <motion.div style={{ y: yCard }} className="lg:col-span-4 max-w-sm w-full lg:max-w-none mx-auto">
          <TiltCard works={featured} />
        </motion.div>
      </div>
    </section>
  );
};
