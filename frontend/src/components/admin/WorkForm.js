import { useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Upload, Loader2 } from "lucide-react";
import { API, authHeaders, formatErr, imgSrc } from "@/lib/api";

const CATS = ["Typeface", "Branding", "Poster", "Packaging", "Illustration"];
const EMPTY = { title: "", category: "Branding", year: String(new Date().getFullYear()), client: "", description: "", image_url: "", price: "", discount: "", discount_ends: "", gallery: [], tags: [], link: "", featured: false, order: 0 };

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
      toast.success("Image uploaded");
    } catch (err) { toast.error(formatErr(err)); } finally { setUploading(false); }
  };

  const uploadGallery = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true);
    try {
      for (const file of files) {
        const fd = new FormData();
        fd.append("file", file);
        const { data } = await axios.post(`${API}/upload`, fd, authHeaders());
        setF((p) => ({ ...p, gallery: [...(p.gallery || []), data.url] }));
      }
      toast.success(`${files.length} preview(s) uploaded`);
    } catch (err) { toast.error(formatErr(err)); } finally { setUploading(false); e.target.value = ""; }
  };
  const removeGallery = (url) => setF((p) => ({ ...p, gallery: p.gallery.filter((g) => g !== url) }));

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    const { id, tagsText, created_at, ...rest } = f;
    const body = { ...rest, order: Number(rest.order) || 0, tags: tagsText.split(",").map((t) => t.trim()).filter(Boolean) };
    try {
      if (id) await axios.put(`${API}/works/${id}`, body, authHeaders());
      else await axios.post(`${API}/works`, body, authHeaders());
      toast.success("Work saved");
      onSaved();
    } catch (err) { toast.error(formatErr(err)); } finally { setSaving(false); }
  };

  return (
    <form onSubmit={save} className="mb-10 border border-zinc-800 bg-[#111114] p-6 sm:p-8 grid md:grid-cols-2 gap-6" data-testid="work-form">
      <div className="space-y-5">
        <Field label="Title"><input className="admin-input" value={f.title} onChange={set("title")} required data-testid="work-title-input" /></Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Category">
            <select className="admin-input" value={f.category} onChange={set("category")} data-testid="work-category-select">
              {CATS.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </Field>
          <Field label="Year"><input className="admin-input" value={f.year} onChange={set("year")} data-testid="work-year-input" /></Field>
        </div>
        <Field label="Client"><input className="admin-input" value={f.client} onChange={set("client")} data-testid="work-client-input" /></Field>
        <Field label="Starting price (e.g. $18.00)"><input className="admin-input" value={f.price} onChange={set("price")} data-testid="work-price-input" /></Field>
        <Field label="Discount label (e.g. 30% OFF, leave empty if none)"><input className="admin-input" value={f.discount} onChange={set("discount")} data-testid="work-discount-input" /></Field>
        <Field label="Sale ends (date & time, optional — shows a countdown)"><input type="datetime-local" className="admin-input" value={f.discount_ends ? new Date(new Date(f.discount_ends).getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16) : ""} onChange={(e) => setF({ ...f, discount_ends: e.target.value ? new Date(e.target.value).toISOString() : "" })} data-testid="work-discount-ends-input" /></Field>
        <Field label="Description"><textarea rows={4} className="admin-input" value={f.description} onChange={set("description")} data-testid="work-description-input" /></Field>
        <Field label="Tags (comma separated)"><input className="admin-input" value={f.tagsText} onChange={set("tagsText")} data-testid="work-tags-input" /></Field>
        <Field label="Link (Behance / Dribbble / etc.)"><input className="admin-input" value={f.link} onChange={set("link")} placeholder="https://" data-testid="work-link-input" /></Field>
        <div className="flex items-center gap-6">
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.featured} onChange={set("featured")} data-testid="work-featured-checkbox" /> Show in hero rotation</label>
          <label className="flex items-center gap-2 text-sm">Order <input type="number" className="admin-input !w-20 !py-1.5" value={f.order} onChange={set("order")} data-testid="work-order-input" /></label>
        </div>
      </div>
      <div className="space-y-4">
        <span className="font-mono text-xs uppercase tracking-[0.2em] text-zinc-400">Image</span>
        <label className="relative flex flex-col items-center justify-center aspect-[4/3] border border-dashed border-zinc-700 hover:border-[#BBFF00] cursor-pointer overflow-hidden transition-colors duration-200" data-testid="work-image-dropzone">
          {f.image_url ? <img src={imgSrc(f.image_url)} alt="" className="absolute inset-0 w-full h-full object-cover" /> : (
            <span className="flex flex-col items-center gap-2 text-zinc-400 text-sm">
              {uploading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Upload className="w-6 h-6" />}
              {uploading ? "Uploading…" : "Click to upload (JPG/PNG/WEBP, max 15MB)"}
            </span>
          )}
          <input type="file" accept="image/*" className="hidden" onChange={upload} data-testid="work-image-input" />
        </label>
        <Field label="or image URL"><input className="admin-input" value={f.image_url} onChange={set("image_url")} data-testid="work-image-url-input" /></Field>
        <div className="space-y-2" data-testid="work-gallery">
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-zinc-400">Previews ({(f.gallery || []).length}) — shown when the work is opened</span>
          <div className="grid grid-cols-4 gap-2">
            {(f.gallery || []).map((g, i) => (
              <div key={g} className="relative aspect-[2/1] bg-black border border-zinc-800">
                <img src={imgSrc(g)} alt="" className="w-full h-full object-cover" />
                <button type="button" onClick={() => removeGallery(g)} data-testid={`work-gallery-remove-${i}`}
                  className="absolute top-1 right-1 w-6 h-6 rounded-full bg-black/80 text-xs hover:bg-red-500">×</button>
              </div>
            ))}
            <label className="aspect-[2/1] grid place-items-center border border-dashed border-zinc-700 hover:border-[#BBFF00] cursor-pointer text-xl text-zinc-400" data-testid="work-gallery-add">
              +<input type="file" accept="image/*" multiple className="hidden" onChange={uploadGallery} data-testid="work-gallery-input" />
            </label>
          </div>
        </div>
        <div className="flex gap-3 pt-4">
          <button disabled={saving || uploading} className="rounded-full bg-[#BBFF00] hover:bg-[#D4FF4D] text-black px-6 py-2.5 font-semibold disabled:opacity-60 transition-colors duration-200" data-testid="work-save-button">{saving ? "Saving…" : "Save"}</button>
          <button type="button" onClick={onCancel} className="rounded-full border border-zinc-700 px-6 py-2.5 hover:border-zinc-400" data-testid="work-cancel-button">Cancel</button>
        </div>
      </div>
    </form>
  );
};
