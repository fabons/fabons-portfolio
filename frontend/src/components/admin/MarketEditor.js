import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { API, authHeaders, fetchMarkets, formatErr } from "@/lib/api";

const Row = ({ m }) => {
  const [v, setV] = useState(m);
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value });
  const save = async () => {
    try { await axios.put(`${API}/marketplaces/${m.key}`, v, authHeaders()); toast.success(`${m.name} disimpan`); }
    catch (e) { toast.error(formatErr(e)); }
  };
  return (
    <div className="border border-zinc-800 bg-[#111114] p-5 space-y-3" data-testid={`market-editor-${m.key}`}>
      <p className="font-display text-xl font-bold">{m.name}</p>
      <input className="admin-input" value={v.url} onChange={set("url")} placeholder="URL profil" data-testid={`market-url-${m.key}`} />
      <input className="admin-input" value={v.handle} onChange={set("handle")} placeholder="Username" data-testid={`market-handle-${m.key}`} />
      <input className="admin-input" value={v.blurb} onChange={set("blurb")} placeholder="Deskripsi singkat" data-testid={`market-blurb-${m.key}`} />
      <button onClick={save} className="rounded-full bg-white text-black px-5 py-2 text-sm font-semibold hover:bg-[#BBFF00] transition-colors duration-200" data-testid={`market-save-${m.key}`}>Simpan</button>
    </div>
  );
};

export const MarketEditor = () => {
  const [list, setList] = useState([]);
  useEffect(() => { fetchMarkets().then(setList).catch(() => setList([])); }, []);
  return (
    <section>
      <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight mb-2">Link Marketplace</h2>
      <p className="text-zinc-400 text-sm mb-8">Isi URL profil kamu di tiap platform.</p>
      <div className="grid md:grid-cols-2 gap-5">{list.map((m) => <Row key={m.key} m={m} />)}</div>
    </section>
  );
};
