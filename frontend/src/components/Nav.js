import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { Logo } from "@/components/Logo";
import { CONTACT } from "@/lib/api";

const LINKS = [
  ["Works", "#works"],
  ["Profile", "#about"],
  ["Type Lab", "#typelab"],
  ["Marketplace", "#markets"],
  ["Contact", "#contact"],
];

export const Nav = () => {
  const [open, setOpen] = useState(false);
  return (
    <header className="fixed top-0 inset-x-0 z-50 backdrop-blur-xl bg-zinc-950/70 border-b border-zinc-800/60">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
        <a href="#top" data-testid="nav-logo-link"><Logo /></a>
        <nav className="hidden md:flex items-center gap-8 font-mono text-xs uppercase tracking-[0.2em]">
          {LINKS.map(([l, h]) => (
            <a key={h} href={h} data-testid={`nav-${h.slice(1)}-link`} className="text-zinc-400 hover:text-white transition-colors duration-200">{l}</a>
          ))}
        </nav>
        <a href={CONTACT.waLink} target="_blank" rel="noreferrer" data-testid="nav-hire-button"
          className="hidden md:inline-flex items-center gap-2 rounded-full bg-[#BBFF00] hover:bg-[#D4FF4D] px-5 py-2 text-sm font-semibold text-black transition-colors duration-200">
          Hire Fabons <ArrowUpRight className="w-4 h-4" />
        </a>
        <button className="md:hidden p-2" onClick={() => setOpen(!open)} data-testid="nav-mobile-toggle" aria-label="Menu">
          {open ? <X /> : <Menu />}
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }}
            className="md:hidden overflow-hidden border-t border-zinc-800 bg-[#0A0A0B]">
            <div className="flex flex-col px-5 py-6 gap-5">
              {LINKS.map(([l, h]) => (
                <a key={h} href={h} onClick={() => setOpen(false)} data-testid={`mobile-nav-${h.slice(1)}-link`}
                  className="font-display text-3xl font-bold">{l}</a>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
};
