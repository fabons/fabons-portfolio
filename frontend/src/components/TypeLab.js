import { useEffect, useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { API, BACKEND_URL } from "@/lib/api";

const FALLBACK = { n: "Display", f: "'Syne', sans-serif" };
const GLYPHS = "AaBbGgKkQqRr&@?!0123".split("");

const useFabonsFonts = () => {
  const [fonts, setFonts] = useState([]);
  useEffect(() => {
    if (!BACKEND_URL) return undefined;
    let alive = true;
    axios.get(`${API}/fonts`).then(async ({ data }) => {
      const list = Array.isArray(data) ? data : [];
      const loaded = await Promise.all(list.map(async (x) => {
        const family = `Fabons ${x.name}`;
        try {
          const face = new FontFace(family, `url(${BACKEND_URL}${x.url})`);
          document.fonts.add(await face.load());
          return { n: x.name, f: `'${family}', sans-serif`, link: x.link || "" };
        } catch { return null; }
      }));
      if (alive) setFonts(loaded.filter(Boolean));
    }).catch(() => {});
    return () => { alive = false; };
  }, []);
  return fonts;
};

export const TypeLab = ({ works = [] }) => {
  const fonts = useFabonsFonts();
  const [text, setText] = useState("Letters have a voice.");
  const [size, setSize] = useState(96);
  const [track, setTrack] = useState(0);
  const [picked, setPicked] = useState(null);
  const font = fonts.find((x) => x.n === picked) || fonts[0] || FALLBACK;
  const price = works.find((w) => w.price && font.n.toLowerCase().startsWith(w.title.toLowerCase()))?.price;

  return (
    <section id="typelab" className="py-24 sm:py-32 bg-[#F4F4F5] text-[#0A0A0B]" data-testid="typelab-section">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8">
        <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="font-mono text-xs tracking-[0.25em] uppercase text-zinc-600 flex items-center gap-3">
              <span className="text-black font-bold">03</span><span className="h-px w-10 bg-zinc-400" />Type Lab
            </div>
            <h2 className="mt-6 font-display text-4xl sm:text-7xl font-extrabold uppercase tracking-tighter leading-[0.9]">Type.<br />Feel it.</h2>
          </div>
          <p className="max-w-sm text-zinc-700 text-sm sm:text-base">Type with Fabons fonts — play with size and tracking and feel how each typeface changes the tone of a message.</p>
        </Reveal>

        <div className="mt-12 grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4 space-y-7 font-mono text-xs uppercase tracking-[0.15em]">
            <input value={text} onChange={(e) => setText(e.target.value)} data-testid="typelab-input" maxLength={60}
              className="w-full bg-transparent border-b-2 border-black py-3 text-base normal-case tracking-normal font-sans outline-none focus:border-zinc-500" placeholder="Type something…" />
            <div className="flex gap-2 flex-wrap" data-testid="typelab-fonts">
              {fonts.map((f) => (
                <button key={f.n} onClick={() => setPicked(f.n)} data-testid={`typelab-font-${f.n.toLowerCase().replace(/\s+/g, "-")}`}
                  style={{ fontFamily: f.f }}
                  className={`px-4 py-2 rounded-full border border-black normal-case tracking-normal text-sm transition-colors duration-200 ${font.n === f.n ? "bg-black text-white" : "hover:bg-black/5"}`}>{f.n}</button>
              ))}
            </div>
            <label className="block">Size — {size}px
              <input type="range" min={32} max={180} value={size} onChange={(e) => setSize(+e.target.value)} data-testid="typelab-size" className="flame-range w-full mt-3" />
            </label>
            <label className="block">Tracking — {track}
              <input type="range" min={-8} max={20} value={track} onChange={(e) => setTrack(+e.target.value)} data-testid="typelab-tracking" className="flame-range w-full mt-3" />
            </label>
            {font.link && (
              <a href={font.link} target="_blank" rel="noreferrer" data-testid="typelab-get-font-button"
                className="group inline-flex items-center gap-3 rounded-full bg-black text-[#BBFF00] px-6 py-3.5 normal-case tracking-normal font-sans text-sm font-semibold hover:bg-[#BBFF00] hover:text-black transition-colors duration-200">
                Get {font.n} on MyFonts{price ? ` — from ${price}` : ""}
                <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:rotate-45" />
              </a>
            )}
          </div>
          <div className="lg:col-span-8 min-h-[320px] border-2 border-black p-6 sm:p-10 flex items-center overflow-hidden" data-testid="typelab-preview">
            <motion.p layout style={{ fontFamily: font.f, fontSize: `clamp(34px, ${size / 9}vw, ${size}px)`, letterSpacing: `${track / 100}em` }}
              className="leading-[0.95] break-words w-full">{text || "Aa"}</motion.p>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-5 sm:grid-cols-10 border-l border-t border-black">
          {GLYPHS.map((g) => (
            <div key={g} style={{ fontFamily: font.f }}
              className="aspect-square border-r border-b border-black grid place-items-center text-3xl sm:text-4xl hover:bg-black hover:text-[#BBFF00] transition-colors duration-200 cursor-default">{g}</div>
          ))}
        </div>
      </div>
    </section>
  );
};
