import { imgSrc } from "@/lib/api";

// Full cover visible on any frame shape, with a blurred fill of itself behind it
export const CoverImg = ({ src, alt, className = "" }) => (
  <>
    <img src={imgSrc(src)} alt="" aria-hidden="true" loading="lazy"
      className="absolute inset-0 w-full h-full object-cover scale-125 blur-2xl opacity-60" />
    <img src={imgSrc(src)} alt={alt} loading="lazy"
      className={`absolute inset-0 w-full h-full object-contain ${className}`} />
  </>
);
