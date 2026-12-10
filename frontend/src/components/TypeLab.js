import { useState } from "react";
import { motion } from "framer-motion";
import { Reveal } from "@/components/Reveal";

const FONTS = [
  { n: "Display", f: "'Syne', sans-serif", w: [500, 600, 700, 800] },
  { n: "Grotesk", f: "'Plus Jakarta Sans', sans-serif", w: [300, 400, 600, 700] },
  { n: "Mono", f: "'JetBrains Mono', monospace", w: [400, 500, 700] },
];
const GLYPHS = "AaBbGgKkQqRr&@?!0123".split("");

export const TypeLab = () => {
  const [text, setText] = useState("Huruf adalah suara.");
  const [size, setSize] = useState(96);
  const [track, setTrack] = useState(-2);
  const [font, setFont] = useState(FONTS[0]);
  const [weight, setWeight] = useState(800);
  const pick = (f) => { setFont(f); setWeight(f.w[f.w.length - 1]); };

  return (
    <section id="typelab" className="py-24 sm:py-32 bg-[#F4F4F5] text-[#0A0A0B]" data-testid="typelab-section">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8">
        <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="font-mono text-xs tracking-[0.25em] uppercase text-zinc-600 flex items-center gap-3">
              <span className="text-black font-bold">03</span><span className="h-px w-10 bg-zinc-400" />Type Lab
            </div>
            <h2 className="mt-6 font-display text-4xl sm:text-7xl font-extrabold uppercase tracking-tighter leading-[0.9]">Ketik.<br />Rasakan.</h2>
          </div>
          <p className="max-w-sm text-zinc-700 text-sm sm:text-base">Mainkan ukuran, tracking, dan ketebalan — rasakan bagaimana bentuk huruf mengubah nada pesan.</p>
        </Reveal>

        <div className="mt-12 grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4 space-y-7 font-mono text-xs uppercase tracking-[0.15em]">
            <input value={text} onChange={(e) => setText(e.target.value)} data-testid="typelab-input" maxLength={60}
              className="w-full bg-transparent border-b-2 border-black py-3 text-base normal-case tracking-normal font-sans outline-none focus:border-zinc-500" placeholder="Ketik sesuatu…" />
            <div className="flex gap-2 flex-wrap">
              {FONTS.map((f) => (
                <button key={f.n} onClick={() => pick(f)} data-testid={`typelab-font-${f.n.toLowerCase()}`}
                  className={`px-4 py-2 rounded-full border border-black transition-colors duration-200 ${font.n === f.n ? "bg-black text-white" : "hover:bg-black/5"}`}>{f.n}</button>
              ))}
            </div>
            <div className="flex gap-2 flex-wrap">
              {font.w.map((w) => (
                <button key={w} onClick={() => setWeight(w)} data-testid={`typelab-weight-${w}`}
                  className={`px-3 py-1.5 rounded-full border border-zinc-400 transition-colors duration-200 ${weight === w ? "bg-black border-black text-[#BBFF00]" : ""}`}>{w}</button>
              ))}
            </div>
            <label className="block">Ukuran — {size}px
              <input type="range" min={32} max={180} value={size} onChange={(e) => setSize(+e.target.value)} data-testid="typelab-size" className="flame-range w-full mt-3" />
            </label>
            <label className="block">Tracking — {track}
              <input type="range" min={-8} max={20} value={track} onChange={(e) => setTrack(+e.target.value)} data-testid="typelab-tracking" className="flame-range w-full mt-3" />
            </label>
          </div>
          <div className="lg:col-span-8 min-h-[320px] border-2 border-black p-6 sm:p-10 flex items-center overflow-hidden" data-testid="typelab-preview">
            <motion.p layout style={{ fontFamily: font.f, fontWeight: weight, fontSize: `clamp(28px, ${size / 14}vw, ${size}px)`, letterSpacing: `${track / 100}em` }}
              className="leading-[0.95] break-words w-full">{text || "Aa"}</motion.p>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-5 sm:grid-cols-10 border-l border-t border-black">
          {GLYPHS.map((g) => (
            <div key={g} style={{ fontFamily: font.f, fontWeight: weight }}
              className="aspect-square border-r border-b border-black grid place-items-center text-3xl sm:text-4xl hover:bg-black hover:text-[#BBFF00] transition-colors duration-200 cursor-default">{g}</div>
          ))}
        </div>
      </div>
    </section>
  );
};
