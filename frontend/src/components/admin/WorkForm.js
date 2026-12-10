import { useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Upload, Loader2 } from "lucide-react";
import { API, authHeaders, formatErr, imgSrc } from "@/lib/api";

const CATS = ["Typeface", "Branding", "Poster", "Packaging", "Illustration"];
const EMPTY = { title: "", category: "Branding", year: String(new Date().getFullYear()), client: "", description: "", image_url: "", tags: [], link: "", featured: false, order: 0 };

const Field = ({ label, children }) => (
  <label className="block space-y-2">
    <span className="font-mono text-xs uppercase tracking-[0.2em] text-zinc-400">{label}</span>
    {children}
  </label>
);

export const WorkForm = ({ initial, onCancel, onSaved }) => {
  const [f, setF] = useState({ ...EMPTY, ...initial, tagsText: (initial.tags || []).join(", ") });
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  const upload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    try {
      const { data } = await axios.post(`${API}/upload`, fd, authHeaders());
      setF((p) => ({ ...p, image_url: data.url }));
      toast.success("Gambar terupload");
    } catch (err) { toast.error(formatErr(err)); } finally { setUploading(false); }
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    const { id, tagsText, created_at, ...rest } = f;
    const body = { ...rest, order: Number(rest.order) || 0, tags: tagsText.split(",").map((t) => t.trim()).filter(Boolean) };
    try {
      if (id) await axios.put(`${API}/works/${id}`, body, authHeaders());
      else await axios.post(`${API}/works`, body, authHeaders());
      toast.success("Karya disimpan");
      onSaved();
    } catch (err) { toast.error(formatErr(err)); } finally { setSaving(false); }
  };

  return (
    <form onSubmit={save} className="mb-10 border border-zinc-800 bg-[#111114] p-6 sm:p-8 grid md:grid-cols-2 gap-6" data-testid="work-form">
      <div className="space-y-5">
        <Field label="Judul"><input className="admin-input" value={f.title} onChange={set("title")} required data-testid="work-title-input" /></Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Kategori">
            <select className="admin-input" value={f.category} onChange={set("category")} data-testid="work-category-select">
              {CATS.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </Field>
          <Field label="Tahun"><input className="admin-input" value={f.year} onChange={set("year")} data-testid="work-year-input" /></Field>
        </div>
        <Field label="Klien"><input className="admin-input" value={f.client} onChange={set("client")} data-testid="work-client-input" /></Field>
        <Field label="Deskripsi"><textarea rows={4} className="admin-input" value={f.description} onChange={set("description")} data-testid="work-description-input" /></Field>
        <Field label="Tags (pisahkan dengan koma)"><input className="admin-input" value={f.tagsText} onChange={set("tagsText")} data-testid="work-tags-input" /></Field>
        <Field label="Link (Behance / Dribbble / dll)"><input className="admin-input" value={f.link} onChange={set("link")} placeholder="https://" data-testid="work-link-input" /></Field>
        <div className="flex items-center gap-6">
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.featured} onChange={set("featured")} data-testid="work-featured-checkbox" /> Tampilkan di hero</label>
          <label className="flex items-center gap-2 text-sm">Urutan <input type="number" className="admin-input !w-20 !py-1.5" value={f.order} onChange={set("order")} data-testid="work-order-input" /></label>
        </div>
      </div>
      <div className="space-y-4">
        <span className="font-mono text-xs uppercase tracking-[0.2em] text-zinc-400">Gambar</span>
        <label className="relative flex flex-col items-center justify-center aspect-[4/3] border border-dashed border-zinc-700 hover:border-[#BBFF00] cursor-pointer overflow-hidden transition-colors duration-200" data-testid="work-image-dropzone">
          {f.image_url ? <img src={imgSrc(f.image_url)} alt="" className="absolute inset-0 w-full h-full object-cover" /> : (
            <span className="flex flex-col items-center gap-2 text-zinc-400 text-sm">
              {uploading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Upload className="w-6 h-6" />}
              {uploading ? "Mengupload…" : "Klik untuk upload (JPG/PNG/WEBP, maks 15MB)"}
            </span>
          )}
          <input type="file" accept="image/*" className="hidden" onChange={upload} data-testid="work-image-input" />
        </label>
        <Field label="atau URL gambar"><input className="admin-input" value={f.image_url} onChange={set("image_url")} data-testid="work-image-url-input" /></Field>
        <div className="flex gap-3 pt-4">
          <button disabled={saving || uploading} className="rounded-full bg-[#BBFF00] hover:bg-[#D4FF4D] text-black px-6 py-2.5 font-semibold disabled:opacity-60 transition-colors duration-200" data-testid="work-save-button">{saving ? "Menyimpan…" : "Simpan"}</button>
          <button type="button" onClick={onCancel} className="rounded-full border border-zinc-700 px-6 py-2.5 hover:border-zinc-400" data-testid="work-cancel-button">Batal</button>
        </div>
      </div>
    </form>
  );
};
