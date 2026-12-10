import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { toast } from "sonner";
import { LogOut, Plus, ExternalLink } from "lucide-react";
import { Logo } from "@/components/Logo";
import { WorkForm } from "@/components/admin/WorkForm";
import { WorkList } from "@/components/admin/WorkList";
import { MarketEditor } from "@/components/admin/MarketEditor";
import { API, getToken, setToken, authHeaders, formatErr } from "@/lib/api";

const Login = ({ onDone }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const submit = async (e) => {
    e.preventDefault();
    setLoading(true); setErr("");
    try {
      const { data } = await axios.post(`${API}/auth/login`, { email, password });
      setToken(data.token);
      onDone();
    } catch (e2) { setErr(formatErr(e2)); } finally { setLoading(false); }
  };
  return (
    <div className="min-h-screen grid place-items-center px-5">
      <form onSubmit={submit} className="w-full max-w-sm space-y-5" data-testid="admin-login-form">
        <Logo />
        <h1 className="font-display text-4xl font-extrabold tracking-tight">Studio Admin</h1>
        <input className="admin-input" type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} data-testid="admin-email-input" required />
        <input className="admin-input" type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} data-testid="admin-password-input" required />
        {err && <p className="text-sm text-red-400" data-testid="admin-login-error">{err}</p>}
        <button disabled={loading} data-testid="admin-login-button" className="w-full rounded-full bg-[#BBFF00] hover:bg-[#D4FF4D] text-black py-3 font-semibold transition-colors duration-200 disabled:opacity-60">
          {loading ? "Masuk…" : "Masuk"}
        </button>
        <a href="/" className="block text-center font-mono text-xs text-zinc-400 hover:text-white" data-testid="admin-back-home">← Kembali ke situs</a>
      </form>
    </div>
  );
};

export default function Admin() {
  const [authed, setAuthed] = useState(null);
  const [works, setWorks] = useState([]);
  const [editing, setEditing] = useState(null);

  const load = useCallback(async () => {
    const { data } = await axios.get(`${API}/works`);
    setWorks(Array.isArray(data) ? data : []);
  }, []);

  useEffect(() => {
    if (!getToken()) { setAuthed(false); return; }
    axios.get(`${API}/auth/me`, authHeaders()).then(() => setAuthed(true)).catch(() => { setToken(null); setAuthed(false); });
  }, []);
  useEffect(() => { if (authed) load(); }, [authed, load]);

  const logout = () => { setToken(null); setAuthed(false); };
  const remove = async (w) => {
    if (!window.confirm(`Hapus "${w.title}"?`)) return;
    try { await axios.delete(`${API}/works/${w.id}`, authHeaders()); toast.success("Karya dihapus"); load(); }
    catch (e) { toast.error(formatErr(e)); }
  };

  if (authed === null) return <div className="min-h-screen bg-[#0A0A0B]" />;
  if (!authed) return <div className="bg-[#0A0A0B] text-white"><Login onDone={() => setAuthed(true)} /></div>;

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-[#F4F4F5]" data-testid="admin-dashboard">
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-zinc-950/80 border-b border-zinc-800">
        <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
          <Logo />
          <div className="flex items-center gap-4 text-sm">
            <a href="/" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-zinc-400 hover:text-white" data-testid="admin-view-site">Lihat situs <ExternalLink className="w-4 h-4" /></a>
            <button onClick={logout} className="inline-flex items-center gap-1.5 text-zinc-400 hover:text-white" data-testid="admin-logout-button"><LogOut className="w-4 h-4" /> Keluar</button>
          </div>
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-5 py-12 space-y-16">
        <section>
          <div className="flex items-end justify-between mb-8">
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight">Karya <span className="text-zinc-500">({works.length})</span></h1>
            <button onClick={() => setEditing({})} data-testid="admin-add-work-button"
              className="inline-flex items-center gap-2 rounded-full bg-[#BBFF00] hover:bg-[#D4FF4D] text-black px-5 py-2.5 font-semibold transition-colors duration-200">
              <Plus className="w-4 h-4" /> Tambah
            </button>
          </div>
          {editing && <WorkForm initial={editing} onCancel={() => setEditing(null)} onSaved={() => { setEditing(null); load(); }} />}
          <WorkList works={works} onEdit={setEditing} onDelete={remove} />
        </section>
        <MarketEditor />
      </main>
    </div>
  );
}
