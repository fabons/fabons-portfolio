import { motion } from "framer-motion";

export const EASE = [0.16, 1, 0.3, 1];

export const Reveal = ({ children, delay = 0, y = 40, className = "" }) => (
  <motion.div
    className={className}
    initial={{ opacity: 0, y }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.1 }}
    transition={{ duration: 0.9, ease: EASE, delay }}
  >
    {children}
  </motion.div>
);

export const Eyebrow = ({ n, children }) => (
  <div className="flex items-center gap-3 font-mono text-xs tracking-[0.25em] uppercase text-zinc-400">
    <span className="text-[#BBFF00]">{n}</span>
    <span className="h-px w-10 bg-zinc-700" />
    <span>{children}</span>
  </div>
);
