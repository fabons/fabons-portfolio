import { motion, useMotionValue, useSpring, useTransform, useScroll } from "framer-motion";
import { ArrowDownRight } from "lucide-react";
import { EASE } from "@/components/Reveal";
import { imgSrc } from "@/lib/api";

const LINES = [
  { t: "Shaping", c: "" },
  { t: "letters &", c: "italic font-medium text-[#BBFF00] pl-[8vw]" },
  { t: "visual noise.", c: "" },
];

const TiltCard = ({ work }) => {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [12, -12]), { stiffness: 120, damping: 14 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-14, 14]), { stiffness: 120, damping: 14 });
  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  const reset = () => { mx.set(0); my.set(0); };
  return (
    <div style={{ perspective: 1100 }} onMouseMove={onMove} onMouseLeave={reset} className="w-full">
      <motion.a href="#works" data-testid="hero-featured-card"
        initial={{ opacity: 0, scale: 0.9, rotate: -4 }} animate={{ opacity: 1, scale: 1, rotate: 0 }}
        transition={{ duration: 1.4, ease: EASE, delay: 0.7 }}
        style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
        className="relative block aspect-[4/5] rounded-sm overflow-hidden border border-zinc-800 bg-[#16161A] shadow-[0_40px_120px_-30px_rgba(187,255,0,0.22)]">
        {work?.image_url && <img src={imgSrc(work.image_url)} alt={work.title} className="absolute inset-0 w-full h-full object-cover" />}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
        <div style={{ transform: "translateZ(60px)" }} className="absolute left-5 right-5 bottom-5 flex items-end justify-between">
          <div>
            <p className="font-mono text-[11px] tracking-[0.25em] uppercase text-[#BBFF00]">Featured</p>
            <p className="font-display text-2xl font-bold leading-tight">{work?.title || "Karya Terbaru"}</p>
          </div>
          <span className="font-mono text-xs text-zinc-300">{work?.year}</span>
        </div>
      </motion.a>
    </div>
  );
};

export const Hero = ({ featured }) => {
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
              Aku <span className="text-white font-semibold">Fabons</span> — merancang huruf, identitas brand, poster, dan kemasan yang berani bicara sebelum dibaca.
            </p>
            <a href="#works" data-testid="hero-see-works-button"
              className="group inline-flex items-center gap-3 self-start rounded-full border border-zinc-700 hover:border-[#BBFF00] px-6 py-3 font-mono text-xs uppercase tracking-[0.2em] transition-colors duration-300">
              Lihat Karya
              <ArrowDownRight className="w-4 h-4 transition-transform duration-300 group-hover:rotate-[-45deg]" />
            </a>
          </motion.div>
        </motion.div>
        <motion.div style={{ y: yCard }} className="lg:col-span-4 max-w-sm w-full lg:max-w-none mx-auto">
          <TiltCard work={featured} />
        </motion.div>
      </div>
    </section>
  );
};
