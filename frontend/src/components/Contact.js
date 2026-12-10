import { useEffect, useState } from "react";
import { Mail, MessageCircle, Instagram, ArrowUp } from "lucide-react";
import { Reveal, Eyebrow } from "@/components/Reveal";
import { CONTACT } from "@/lib/api";

const ITEMS = [
  { k: "email", label: "Email", value: CONTACT.email, href: `mailto:${CONTACT.email}`, Icon: Mail },
  { k: "whatsapp", label: "WhatsApp", value: CONTACT.wa, href: CONTACT.waLink, Icon: MessageCircle },
  { k: "instagram", label: "Instagram", value: `@${CONTACT.ig}`, href: CONTACT.igLink, Icon: Instagram },
];

const Clock = () => {
  const [t, setT] = useState("");
  useEffect(() => {
    const tick = () => setT(new Date().toLocaleTimeString("id-ID", { timeZone: "Asia/Jakarta", hour12: false }));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return <span data-testid="footer-clock">{t} WIB</span>;
};

export const Contact = () => (
  <section id="contact" className="pt-24 sm:pt-32 lg:pt-40 border-t border-zinc-800 overflow-hidden" data-testid="contact-section">
    <div className="max-w-[1440px] mx-auto px-5 sm:px-8">
      <Reveal>
        <Eyebrow n="05">Kontak</Eyebrow>
        <h2 className="mt-6 font-display text-4xl sm:text-7xl lg:text-[7rem] font-extrabold uppercase tracking-tighter leading-[0.88]">
          Ada proyek?<br /><a href={CONTACT.waLink} target="_blank" rel="noreferrer" data-testid="contact-cta-link" className="text-[#BBFF00] hover:italic">Ayo ngobrol →</a>
        </h2>
      </Reveal>
      <div className="mt-16 grid md:grid-cols-3 border-t border-zinc-800">
        {ITEMS.map(({ k, label, value, href, Icon }, i) => (
          <Reveal key={k} delay={i * 0.08}>
            <a href={href} target="_blank" rel="noreferrer" data-testid={`contact-${k}-link`}
              className="group flex flex-col gap-6 py-10 md:px-8 md:first:pl-0 border-b md:border-b-0 md:border-r border-zinc-800 hover:text-[#BBFF00] transition-colors duration-200">
              <Icon className="w-6 h-6" />
              <span className="font-mono text-xs uppercase tracking-[0.25em] text-zinc-400">{label}</span>
              <span className="text-xl sm:text-2xl font-semibold break-all">{value}</span>
            </a>
          </Reveal>
        ))}
      </div>
    </div>
    <footer className="mt-24 border-t border-zinc-800" data-testid="footer">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 py-8 flex flex-col sm:flex-row gap-4 justify-between font-mono text-xs uppercase tracking-[0.2em] text-zinc-400">
        <span>© {new Date().getFullYear()} Fabons — Indonesia</span>
        <Clock />
        <a href="#top" data-testid="footer-back-to-top" className="inline-flex items-center gap-2 hover:text-white">Kembali ke atas <ArrowUp className="w-3.5 h-3.5" /></a>
      </div>
      <div className="font-display font-extrabold uppercase text-outline leading-[0.75] tracking-tighter text-center text-[27vw] select-none -mb-[3vw]" aria-hidden>Fabons</div>
    </footer>
  </section>
);
