import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ArrowUpRight } from "lucide-react";
import { EASE } from "@/components/Reveal";
import { imgSrc } from "@/lib/api";
import { Countdown, saleActive } from "@/components/Countdown";

export const WorkModal = ({ work, onClose }) => {
  useEffect(() => {
    if (!work) return undefined;
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    window.__lenis?.stop();
    return () => { window.removeEventListener("keydown", onKey); window.__lenis?.start(); };
  }, [work, onClose]);

  return (
    <AnimatePresence>
      {work && (
        <motion.div key="modal" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-[70] bg-black/85 backdrop-blur-md overflow-y-auto" data-lenis-prevent onClick={onClose} data-testid="work-modal">
          <motion.div initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }}
            transition={{ duration: 0.7, ease: EASE }} onClick={(e) => e.stopPropagation()}
            className="relative max-w-6xl mx-auto my-6 sm:my-12 bg-[#111114] border border-zinc-800 rounded-sm overflow-hidden mx-4 sm:mx-auto">
            <button onClick={onClose} data-testid="work-modal-close"
              className="absolute top-4 right-4 z-10 grid place-items-center w-11 h-11 rounded-full bg-white text-black hover:bg-[#BBFF00] transition-colors duration-200" aria-label="Close">
              <X className="w-5 h-5" />
            </button>
            <div className="bg-black">
              {work.image_url && <img src={imgSrc(work.image_url)} alt={work.title} className="w-full max-h-[75vh] object-contain mx-auto" />}
            </div>
            <div className="grid md:grid-cols-12 gap-8 p-6 sm:p-10">
              <div className="md:col-span-7">
                <p className="font-mono text-xs tracking-[0.25em] uppercase text-[#BBFF00]">{work.category}</p>
                <h3 className="mt-3 font-display text-3xl sm:text-5xl font-extrabold tracking-tight" data-testid="work-modal-title">{work.title}</h3>
                {work.price && <p className="mt-3 font-mono text-sm text-[#BBFF00]" data-testid="work-modal-price">From {work.price} USD{saleActive(work) && <span className="ml-3 bg-[#FF2D55] text-white font-bold px-2 py-0.5 rounded-full text-xs" data-testid="work-modal-discount">{work.discount}</span>}</p>}
                <Countdown end={work.discount_ends} testId="work-modal-countdown" className="mt-2 inline-block font-mono text-sm text-[#FF6B85]" />
                <p className="mt-5 text-zinc-300 leading-relaxed whitespace-pre-line">{work.description}</p>
              </div>
              <div className="md:col-span-5 space-y-4 font-mono text-sm">
                {[["Client", work.client], ["Year", work.year]].filter(([, v]) => v).map(([k, v]) => (
                  <div key={k} className="flex justify-between border-b border-zinc-800 pb-3">
                    <span className="text-zinc-400 uppercase text-xs tracking-[0.2em]">{k}</span><span>{v}</span>
                  </div>
                ))}
                <div className="flex flex-wrap gap-2 pt-1">
                  {(work.tags || []).map((t) => (
                    <span key={t} className="rounded-full border border-zinc-700 px-3 py-1 text-xs text-zinc-300">{t}</span>
                  ))}
                </div>
                {work.link && (
                  <a href={work.link} target="_blank" rel="noreferrer" data-testid="work-modal-link"
                    className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#BBFF00] hover:bg-[#D4FF4D] px-6 py-3 text-black font-sans font-semibold transition-colors duration-200">
                    {work.link.includes("myfonts.com") ? "Buy Font on MyFonts" : "View Project"} <ArrowUpRight className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>
            {work.gallery?.length > 0 && (
              <div className="px-4 sm:px-10 pb-10 space-y-4 sm:space-y-6" data-testid="work-modal-gallery">
                <p className="font-mono text-xs tracking-[0.25em] uppercase text-zinc-400">Previews — {work.gallery.length}</p>
                {work.gallery.map((g, i) => (
                  <img key={g} src={imgSrc(g)} alt={`${work.title} preview ${i + 2}`} loading="lazy"
                    className="w-full h-auto block border border-zinc-800 bg-black" data-testid={`work-modal-preview-${i}`} />
                ))}
                {work.link && (
                  <a href={work.link} target="_blank" rel="noreferrer" data-testid="work-modal-link-bottom"
                    className="flex items-center justify-center gap-2 rounded-full bg-[#BBFF00] hover:bg-[#D4FF4D] px-6 py-4 text-black font-semibold transition-colors duration-200">
                    {work.link.includes("myfonts.com") ? `Get ${work.title} on MyFonts` : "View Project"} <ArrowUpRight className="w-4 h-4" />
                  </a>
                )}
              </div>
            )}

          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
