import { Reveal, Eyebrow } from "@/components/Reveal";

const SKILLS = ["Type Design", "Logo & Logotype", "Brand Identity", "Lettering", "Poster & Editorial", "Packaging"];
const TOOLS = ["Illustrator", "Photoshop", "FontLab", "Canva", "Adobe Premiere", "Figma"];

export const About = () => (
  <section id="about" className="py-24 sm:py-32 lg:py-40 border-t border-zinc-800" data-testid="about-section">
    <div className="max-w-[1440px] mx-auto px-5 sm:px-8 grid lg:grid-cols-12 gap-12 lg:gap-16">
      <Reveal className="lg:col-span-4">
        <Eyebrow n="02">Profile</Eyebrow>
        <div className="mt-10 flex flex-col items-start gap-5" data-testid="about-brand">
          <img src="/logo-mark.png" alt="Logo Fabons" className="w-40 sm:w-48 h-auto object-contain" data-testid="about-logo" />
          <span className="font-display font-extrabold uppercase tracking-tighter text-5xl sm:text-6xl leading-none" data-testid="about-brand-name">Fabons</span>
        </div>
      </Reveal>
      <div className="lg:col-span-8">
        <Reveal>
          <p className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold leading-[1.1] tracking-tight" data-testid="about-statement">
            I believe every letter has <span className="text-[#BBFF00] italic">character</span> — my job is to make it heard, even before it's read.
          </p>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="mt-10 max-w-2xl text-zinc-400 leading-relaxed">
            Fabons is a graphic designer and typeface designer based in Indonesia, focused on type design, visual identity and print — from the first glyph sketch to a complete brand system. Open to local and international collaborations.
          </p>
        </Reveal>
        <div className="mt-14 grid sm:grid-cols-2 gap-10">
          <Reveal delay={0.15}>
            <h4 className="font-mono text-xs uppercase tracking-[0.25em] text-zinc-400 mb-5">Expertise</h4>
            <ul className="space-y-3">
              {SKILLS.map((s, i) => (
                <li key={s} className="flex items-baseline gap-4 border-b border-zinc-800 pb-3 text-lg">
                  <span className="font-mono text-xs text-[#BBFF00]">{String(i + 1).padStart(2, "0")}</span>{s}
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={0.25}>
            <h4 className="font-mono text-xs uppercase tracking-[0.25em] text-zinc-400 mb-5">Tools</h4>
            <div className="flex flex-wrap gap-2">
              {TOOLS.map((t) => <span key={t} className="rounded-full border border-zinc-700 px-4 py-2 text-sm text-zinc-200">{t}</span>)}
            </div>
          </Reveal>
        </div>
      </div>
    </div>
  </section>
);
