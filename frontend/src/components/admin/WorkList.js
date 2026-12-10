import { Pencil, Trash2, Star } from "lucide-react";
import { imgSrc } from "@/lib/api";

export const WorkList = ({ works, onEdit, onDelete }) => (
  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5" data-testid="admin-work-list">
    {works.map((w) => (
      <div key={w.id} className="border border-zinc-800 bg-[#111114]" data-testid={`admin-work-${w.id}`}>
        <div className="relative aspect-[4/3] bg-black">
          {w.image_url && <img src={imgSrc(w.image_url)} alt={w.title} className="w-full h-full object-cover" />}
          {w.featured && <Star className="absolute top-3 left-3 w-5 h-5 text-[#BBFF00] fill-[#BBFF00]" />}
        </div>
        <div className="p-4 flex items-start justify-between gap-3">
          <div>
            <p className="font-semibold">{w.title}</p>
            <p className="font-mono text-xs text-zinc-400">{w.category} · {w.year}</p>
          </div>
          <div className="flex gap-1">
            <button onClick={() => onEdit(w)} className="p-2 hover:text-[#BBFF00]" aria-label="Edit" data-testid={`admin-edit-${w.id}`}><Pencil className="w-4 h-4" /></button>
            <button onClick={() => onDelete(w)} className="p-2 hover:text-red-400" aria-label="Delete" data-testid={`admin-delete-${w.id}`}><Trash2 className="w-4 h-4" /></button>
          </div>
        </div>
      </div>
    ))}
  </div>
);
