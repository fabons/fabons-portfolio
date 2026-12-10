export const LogoMark = ({ className = "w-8 h-8" }) => (
  <img src="/logo-mark.png" alt="" className={`${className} object-contain`} aria-hidden="true" />
);

export const Logo = () => (
  <span className="flex items-center gap-2.5" data-testid="brand-logo">
    <LogoMark />
    <span className="font-display font-extrabold tracking-tight text-lg">FABONS</span>
  </span>
);
