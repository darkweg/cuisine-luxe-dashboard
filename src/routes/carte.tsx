import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { X, Plus, Leaf, Wheat, Nut, Star } from "lucide-react";
import { PublicLayout } from "@/components/public-layout";

export const Route = createFileRoute("/carte")({
  head: () => ({
    meta: [
      { title: "The Carte — Maison" },
      { name: "description", content: "The full Maison menu — entrées, plats, fromages, desserts, and the cellar." },
      { property: "og:title", content: "The Carte — Maison" },
      { property: "og:description", content: "Seasonal French cooking, by the carte." },
    ],
  }),
  component: CartePage,
});

type Tag = "V" | "VG" | "GF" | "N";
interface Item {
  name: string;
  desc: string;
  price: number | { half: number; full: number };
  pairing?: string;
  tags?: Tag[];
  signature?: boolean;
  img?: string;
}
interface Section { id: string; title: string; french: string; items: Item[] }

const SECTIONS: Section[] = [
  { id: "specials", title: "Daily Specials", french: "Plat du jour", items: [
    { name: "Coquilles Saint-Jacques", desc: "Hand-dived Normandy scallops, beurre blanc, sea aster, finger lime", price: 34, signature: true, pairing: "Sancerre 'Les Caillottes'", img: "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=900&q=80", tags: ["GF"] },
    { name: "Pithivier de Gibier", desc: "Game pie, hen of the woods, sauce périgueux", price: 36, pairing: "Pomerol, Château La Pointe", img: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=80" },
  ]},
  { id: "entrees", title: "Les Entrées", french: "To begin", items: [
    { name: "Tartare de Bœuf", desc: "Hand-cut Charolais, smoked egg yolk, frites maison", price: { half: 14, full: 22 }, img: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=80" },
    { name: "Soupe à l'Oignon", desc: "Slow-cooked beef broth, gruyère crouton", price: 14, tags: ["V"], pairing: "Crémant de Loire" },
    { name: "Salade Niçoise", desc: "Yellowfin tuna, soft egg, haricots verts, anchovy", price: 18, tags: ["GF"] },
    { name: "Velouté de Châtaigne", desc: "Roasted chestnut, brown butter, sage", price: 13, tags: ["V","VG","N"] },
  ]},
  { id: "plats", title: "Les Plats", french: "The mains", items: [
    { name: "Filet de Bœuf Bordelaise", desc: "Line-aged Charolais, smoked marrow, charred shallot", price: 38, signature: true, pairing: "Saint-Estèphe, 5e cru", img: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=900&q=80", tags: ["GF"] },
    { name: "Risotto Truffe Noire", desc: "Carnaroli, Périgord truffle, aged parmesan, brown butter", price: 32, signature: true, tags: ["V","GF"], pairing: "Meursault, Domaine Roulot", img: "https://images.unsplash.com/photo-1476124369491-e7addf5db371?auto=format&fit=crop&w=900&q=80" },
    { name: "Sole Meunière", desc: "Whole sole, brown butter, capers, lemon confit", price: 42, pairing: "Chablis 1er Cru" },
    { name: "Canard à l'Orange", desc: "Aged duck breast, blood orange, bitter chicory", price: 34 },
    { name: "Gnocchi Sauge", desc: "Hand-rolled potato gnocchi, sage, brown butter, hazelnut", price: 24, tags: ["V","N"] },
  ]},
  { id: "fromages", title: "Les Fromages", french: "From the trolley", items: [
    { name: "Selection of 3", desc: "Curated daily from our affineur in Lyon, with quince and walnut bread", price: 16, tags: ["V","N"] },
    { name: "Selection of 5", desc: "An extended journey through the regions of France", price: 24, tags: ["V","N"] },
  ]},
  { id: "desserts", title: "Les Desserts", french: "To finish", items: [
    { name: "Tarte aux Pommes", desc: "Caramelized apples, Calvados ice cream, honeycomb", price: 12, tags: ["V"], img: "https://images.unsplash.com/photo-1568571780765-9276ac8b75a2?auto=format&fit=crop&w=900&q=80" },
    { name: "Mousse au Chocolat", desc: "70% Valrhona, fleur de sel, olive oil", price: 10, tags: ["V","GF"] },
    { name: "Mille-Feuille Vanille", desc: "Tahitian vanilla cream, caramelised feuilletage", price: 12, tags: ["V"] },
    { name: "Île Flottante", desc: "Poached meringue, crème anglaise, praline", price: 11, tags: ["V","GF","N"] },
  ]},
  { id: "boissons", title: "La Cave", french: "Drinks & wine", items: [
    { name: "House Bordeaux (glass / bottle)", desc: "Château Loudenne, Médoc 2019", price: { half: 11, full: 48 } },
    { name: "Natural Wine Flight", desc: "Three pours, chosen by our sommelier", price: 22 },
    { name: "Crémant de Loire", desc: "Bouvet Ladubay, Saumur", price: 14 },
    { name: "Pastis Maison", desc: "House blend, served traditional", price: 9 },
  ]},
];

function CartePage() {
  const [open, setOpen] = useState<Item | null>(null);

  return (
    <PublicLayout>
      <section className="max-w-[1200px] mx-auto px-6 md:px-12 pt-14 pb-10">
        <div className="editorial-label mb-3">The Carte · Hiver 2026</div>
        <h1 className="font-serif text-5xl md:text-7xl leading-[0.95]">
          The full <em className="italic text-primary">menu</em>.
        </h1>
        <p className="mt-5 max-w-xl text-muted-foreground">
          Sourced within a day's drive, cooked over live fire. Allergens listed
          beside each dish; full ingredient lists available on request.
        </p>
      </section>

      <div className="sticky top-[73px] z-30 bg-background/95 backdrop-blur border-y hairline">
        <nav className="max-w-[1200px] mx-auto px-6 md:px-12 flex gap-6 overflow-x-auto py-3 text-[11px] uppercase tracking-[0.22em]">
          {SECTIONS.map(s => (
            <a key={s.id} href={`#${s.id}`} className="whitespace-nowrap text-foreground/70 hover:text-primary">{s.title}</a>
          ))}
        </nav>
      </div>

      <section className="max-w-[1200px] mx-auto px-6 md:px-12 py-14 space-y-20">
        {SECTIONS.map(sec => (
          <div key={sec.id} id={sec.id}>
            <div className="flex items-baseline justify-between mb-8 gap-6 border-b hairline pb-4">
              <div>
                <div className="editorial-label mb-1">{sec.french}</div>
                <h2 className="font-serif text-4xl md:text-5xl">{sec.title}</h2>
              </div>
            </div>
            <ul className="divide-y hairline">
              {sec.items.map(item => (
                <li key={item.name} className="grid sm:grid-cols-[1fr_auto] gap-4 py-6">
                  <div>
                    <button onClick={() => setOpen(item)} className="text-left group">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-serif text-2xl group-hover:text-primary transition-colors">{item.name}</h3>
                        {item.signature && <span title="Chef's Signature" className="inline-flex items-center gap-1 text-gold text-[10px] uppercase tracking-[0.2em]"><Star size={10} fill="currentColor" strokeWidth={0} /> Signature</span>}
                        {item.tags?.map(t => <TagIcon key={t} tag={t} />)}
                      </div>
                      <p className="text-sm text-muted-foreground mt-1 max-w-2xl">{item.desc}</p>
                      {item.pairing && <p className="text-xs italic text-gold/90 mt-2">Pairs beautifully with our {item.pairing}.</p>}
                    </button>
                  </div>
                  <div className="flex sm:flex-col items-end justify-between sm:justify-start gap-3 sm:gap-2">
                    <PriceTag price={item.price} />
                    <button onClick={() => setOpen(item)} className="inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.2em] text-primary hover:gap-2 transition-all">
                      <Plus size={12} /> Add
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      {open && <Lightbox item={open} onClose={() => setOpen(null)} />}
    </PublicLayout>
  );
}

function PriceTag({ price }: { price: Item["price"] }) {
  if (typeof price === "number") return <div className="font-serif text-xl text-primary">€{price}</div>;
  return (
    <div className="text-right">
      <div className="text-xs text-muted-foreground">Half · Full</div>
      <div className="font-serif text-lg text-primary">€{price.half} · €{price.full}</div>
    </div>
  );
}

function TagIcon({ tag }: { tag: Tag }) {
  const map: Record<Tag, { Icon: typeof Leaf; label: string }> = {
    V: { Icon: Leaf, label: "Vegetarian" },
    VG: { Icon: Leaf, label: "Vegan" },
    GF: { Icon: Wheat, label: "Gluten-Free" },
    N: { Icon: Nut, label: "Contains Nuts" },
  };
  const { Icon, label } = map[tag];
  return <span title={label} className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider text-muted-foreground border hairline px-1.5 py-0.5"><Icon size={10} />{tag}</span>;
}

function Lightbox({ item, onClose }: { item: Item; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-foreground/50 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-card max-w-2xl w-full rounded-2xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
        {item.img && (
          <div className="aspect-[16/9] overflow-hidden">
            <img src={item.img} alt={item.name} className="w-full h-full object-cover" />
          </div>
        )}
        <div className="p-8 relative">
          <button onClick={onClose} className="absolute top-4 right-4 opacity-70 hover:opacity-100"><X size={18} /></button>
          <h3 className="font-serif text-3xl">{item.name}</h3>
          <p className="text-muted-foreground mt-2">{item.desc}</p>
          {item.pairing && <p className="mt-3 text-sm italic text-gold/90">Pairs beautifully with our {item.pairing}.</p>}
          <div className="mt-6 flex items-center justify-between">
            <PriceTag price={item.price} />
            <a href="/order" className="rounded-full bg-primary text-primary-foreground px-7 py-3 text-xs uppercase tracking-[0.22em] hover:bg-primary/90">Add to order</a>
          </div>
          <a href="/reserve" className="block mt-4 text-xs uppercase tracking-[0.22em] text-primary underline underline-offset-8 decoration-gold">Book a table to try this dish tonight →</a>
        </div>
      </div>
    </div>
  );
}