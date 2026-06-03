import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, Pencil, Trash2, X } from "lucide-react";
import { EditorialTitle, Em } from "@/components/editorial-title";

export const Route = createFileRoute("/_app/menu")({
  head: () => ({ meta: [{ title: "Menu — Maison" }] }),
  component: MenuPage,
});

const CATEGORIES = ["All", "Entrées", "Plats", "Desserts", "Boissons"] as const;
type Category = (typeof CATEGORIES)[number];

interface Dish {
  name: string;
  category: Exclude<Category, "All">;
  price: number;
  img: string;
}

const DISHES: Dish[] = [
  { name: "Tartare de bœuf", category: "Entrées", price: 18, img: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80" },
  { name: "Soupe à l'oignon", category: "Entrées", price: 12, img: "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=800&q=80" },
  { name: "Salade niçoise", category: "Entrées", price: 14, img: "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80" },
  { name: "Filet de bœuf bordelaise", category: "Plats", price: 38, img: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80" },
  { name: "Risotto aux truffes", category: "Plats", price: 28, img: "https://images.unsplash.com/photo-1476124369491-e7addf5db371?auto=format&fit=crop&w=800&q=80" },
  { name: "Sole meunière", category: "Plats", price: 42, img: "https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=800&q=80" },
  { name: "Tarte fine aux pommes", category: "Desserts", price: 9, img: "https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=800&q=80" },
  { name: "Mousse au chocolat", category: "Desserts", price: 8, img: "https://images.unsplash.com/photo-1541783245831-57d6fb0926d3?auto=format&fit=crop&w=800&q=80" },
  { name: "Vin rouge — Bordeaux", category: "Boissons", price: 11, img: "https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=800&q=80" },
];

function MenuPage() {
  const [cat, setCat] = useState<Category>("All");
  const [open, setOpen] = useState(false);

  const filtered = cat === "All" ? DISHES : DISHES.filter((d) => d.category === cat);

  return (
    <div className="px-6 md:px-12 py-12 max-w-[1500px] mx-auto">
      <div className="flex items-end justify-between gap-6 flex-wrap mb-10">
        <EditorialTitle label="Carte · the catalogue">
          Featured <Em>Collections</Em>
        </EditorialTitle>
        <button
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 rounded-full bg-primary text-primary-foreground px-5 py-2.5 text-xs uppercase tracking-[0.2em] hover:bg-primary/90"
        >
          <Plus size={14} /> Add Dish
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2 mb-10">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => setCat(c)}
            className={`px-4 py-1.5 rounded-full text-xs uppercase tracking-[0.18em] border hairline transition-colors ${
              cat === c ? "bg-primary text-primary-foreground border-primary" : "text-muted-foreground hover:text-primary"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
        {filtered.map((d) => (
          <article key={d.name} className="group">
            <div className="aspect-[4/5] rounded-md overflow-hidden bg-secondary mb-4 relative">
              <img
                src={d.img}
                alt={d.name}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
              />
              <div className="absolute top-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button className="w-8 h-8 rounded-full bg-card/90 backdrop-blur-sm flex items-center justify-center hover:bg-card">
                  <Pencil size={13} />
                </button>
                <button className="w-8 h-8 rounded-full bg-card/90 backdrop-blur-sm flex items-center justify-center hover:bg-card">
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
            <div className="editorial-label mb-1">{d.category}</div>
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="font-serif text-xl">{d.name}</h3>
              <div className="font-serif text-xl text-primary">€{d.price}</div>
            </div>
          </article>
        ))}
      </div>

      {open && <AddDishModal onClose={() => setOpen(false)} />}
    </div>
  );
}

function AddDishModal({ onClose }: { onClose: () => void }) {
  const inputCls =
    "w-full bg-transparent border-0 border-b hairline focus:border-gold focus:outline-none py-1.5 text-sm";
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-foreground/30 backdrop-blur-sm">
      <div className="bg-card rounded-2xl w-full max-w-lg p-8">
        <div className="flex items-start justify-between mb-6">
          <div>
            <div className="editorial-label mb-2">New entry</div>
            <h3 className="font-serif text-3xl">
              Add a <em className="italic font-normal text-primary">dish</em>
            </h3>
          </div>
          <button onClick={onClose} className="opacity-60 hover:opacity-100"><X size={20} /></button>
        </div>
        <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); onClose(); }}>
          <Field label="Name"><input className={inputCls} placeholder="e.g. Tarte fine aux pommes" /></Field>
          <Field label="Category">
            <select className={inputCls}>
              <option>Entrées</option><option>Plats</option><option>Desserts</option><option>Boissons</option>
            </select>
          </Field>
          <Field label="Price (€)"><input className={inputCls} type="number" defaultValue={0} /></Field>
          <Field label="Description"><textarea className={inputCls} rows={3} /></Field>
          <button type="submit" className="w-full rounded-full bg-primary text-primary-foreground py-3 text-xs uppercase tracking-[0.22em] hover:bg-primary/90">
            Save Dish
          </button>
        </form>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <div className="editorial-label mb-2">{label}</div>
      {children}
    </label>
  );
}