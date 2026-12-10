import { useEffect, useState } from "react";
import Lenis from "lenis";
import { Nav } from "@/components/Nav";
import { Hero } from "@/components/Hero";
import { Marquee } from "@/components/Marquee";
import { Works } from "@/components/Works";
import { About } from "@/components/About";
import { TypeLab } from "@/components/TypeLab";
import { Markets } from "@/components/Markets";
import { Contact } from "@/components/Contact";
import { fetchWorks, fetchMarkets } from "@/lib/api";

const useLenis = () => {
  useEffect(() => {
    const lenis = new Lenis({ duration: 1.2, anchors: true });
    window.__lenis = lenis;
    let raf;
    const loop = (t) => { lenis.raf(t); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); lenis.destroy(); window.__lenis = undefined; };
  }, []);
};

export default function Home() {
  const [works, setWorks] = useState([]);
  const [markets, setMarkets] = useState([]);
  useLenis();
  useEffect(() => {
    fetchWorks().then(setWorks).catch(() => setWorks([]));
    fetchMarkets().then(setMarkets).catch(() => setMarkets([]));
  }, []);
  const picked = works.filter((w) => w.featured);
  const featured = picked.length ? picked : works.slice(0, 1);

  return (
    <main className="bg-[#0A0A0B] text-[#F4F4F5] overflow-x-clip">
      <Nav />
      <Hero featured={featured} />
      <Marquee />
      <Works works={works} />
      <About />
      <TypeLab works={works} />
      {markets.length > 0 && <Markets markets={markets} />}
      <Contact />
    </main>
  );
}
