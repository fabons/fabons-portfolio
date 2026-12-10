import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { Reveal, Eyebrow, EASE } from "@/components/Reveal";

const COLORS = { behance: "#0057FF", dribbble: "#EA4C89", graphicriver: "#5C8F22", gumroad: "#C2338F", myfonts: "#D9001B" };
const TAG = { behance: "Case Studies", dribbble: "Shots & WIP", graphicriver: "Envato Market", gumroad: "Direct Shop", myfonts: "Font Licenses" };

export const Markets = ({ markets }) => (
  <section id="markets" className="py-24 sm:py-32 lg:py-40" data-testid="markets-section">
    <div className="max-w-[1440px] mx-auto px-5 sm:px-8">
      <Reveal>
        <Eyebrow n="04">Marketplace</Eyebrow>
        <h2 className="mt-6 font-display text-4xl sm:text-7xl lg:text-8xl font-extrabold uppercase tracking-tighter leading-[0.9]">
          Find me<br /><span className="text-outline">online.</span>
        </h2>
      </Reveal>
      <div className="mt-16 border-t border-zinc-800">
        {markets.map((m, i) => (
          <motion.a key={m.key} href={m.url} target="_blank" rel="noreferrer" data-testid={`market-${m.key}-link`}
            initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.8, ease: EASE, delay: i * 0.08 }}
            className="group relative grid grid-cols-12 items-center gap-4 border-b border-zinc-800 py-8 sm:py-10 overflow-hidden">
            <span className="absolute inset-0 origin-bottom scale-y-0 group-hover:scale-y-100 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
              style={{ background: COLORS[m.key] || "#BBFF00" }} />
            <span className="relative col-span-2 sm:col-span-1 font-mono text-xs text-zinc-400 group-hover:text-white">{String(i + 1).padStart(2, "0")}</span>
            <span className="relative col-span-10 sm:col-span-5 font-display text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight group-hover:translate-x-3 transition-transform duration-500">{m.name}</span>
            <span className="relative col-span-12 sm:col-span-4 text-sm text-zinc-400 group-hover:text-white pl-[16.6%] sm:pl-0">
              <span className="block font-mono text-[11px] uppercase tracking-[0.2em] mb-1 text-zinc-300 group-hover:text-white">{TAG[m.key]} · {m.handle}</span>
              {m.blurb}
            </span>
            <span className="relative hidden sm:grid col-span-2 justify-self-end place-items-center w-14 h-14 rounded-full border border-zinc-700 group-hover:bg-white group-hover:text-black group-hover:border-white transition-colors duration-300">
              <ArrowUpRight className="w-5 h-5 group-hover:rotate-45 transition-transform duration-300" />
            </span>
          </motion.a>
        ))}
      </div>
    </div>
  </section>
);
