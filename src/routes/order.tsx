import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Plus, Minus, ShoppingBag, Car, Clock, Check, X } from "lucide-react";
import { PublicLayout } from "@/components/public-layout";

export const Route = createFileRoute("/order")({
  head: () => ({
    meta: [
      { title: "Order Pickup — Maison" },
      { name: "description", content: "Order Maison classics for pickup or curbside. Schedule a time or ASAP." },
      { property: "og:title", content: "Order Pickup — Maison" },
      { property: "og:description", content: "Schedule pickup, curbside available." },
    ],
  }),
  component: OrderPage,
});

interface Dish {
  id: string;
  name: string;
  note: string;
  price: number;
  cat: string;
  img: string;
  temps?: string[];
  addons?: { label: string; price: number }[];
  removes?: string[];
  signature?: boolean;
}

const MENU: Dish[] = [
  { id: "tartare", name: "Tartare de Bœuf", note: "Hand-cut, smoked egg yolk, frites", price: 22, cat: "Entrées", img: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=80", temps: ["Classic", "Spiced"], addons: [{ label: "Extra frites", price: 4 }, { label: "Truffle shaving", price: 8 }] },
  { id: "soupe", name: "Soupe à l'Oignon", note: "Beef broth, gruyère crouton", price: 14, cat: "Entrées", img: "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=900&q=80", removes: ["No cheese", "No bread"] },
  { id: "filet", name: "Filet de Bœuf", note: "Bordelaise, smoked marrow", price: 38, cat: "Plats", img: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=900&q=80", temps: ["Rare", "Medium Rare", "Medium", "Well"], addons: [{ label: "Pommes purée", price: 6 }, { label: "Sauce on the side", price: 0 }], signature: true },
  { id: "risotto", name: "Risotto Truffe Noire", note: "Carnaroli, Périgord truffle", price: 32, cat: "Plats", img: "https://images.unsplash.com/photo-1476124369491-e7addf5db371?auto=format&fit=crop&w=900&q=80", signature: true, addons: [{ label: "Extra parmesan", price: 3 }] },
  { id: "sole", name: "Sole Meunière", note: "Brown butter, capers, lemon", price: 36, cat: "Plats", img: "https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=900&q=80" },
  { id: "tarte", name: "Tarte aux Pommes", note: "Calvados ice cream", price: 12, cat: "Desserts", img: "https://images.unsplash.com/photo-1568571780765-9276ac8b75a2?auto=format&fit=crop&w=900&q=80" },
  { id: "mousse", name: "Mousse au Chocolat", note: "70% Valrhona, fleur de sel", price: 10, cat: "Desserts", img: "https://images.unsplash.com/photo-1541783245831-57d6fb0926d3?auto=format&fit=crop&w=900&q=80" },
];

interface CartItem { id: string; dish: Dish; qty: number; temp?: string; addons: string[]; removes: string[]; }

function OrderPage() {
  const [mode, setMode] = useState<"asap" | "scheduled">("asap");
  const [pickup, setPickup] = useState<"counter" | "curbside">("counter");
  const [opened, setOpened] = useState<Dish | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [stage, setStage] = useState(0); // 0 menu, 1 checkout, 2 tracking

  const subtotal = cart.reduce((s, c) => s + c.qty * (c.dish.price + c.addons.reduce((a, label) => a + (c.dish.addons?.find(x => x.label===label)?.price ?? 0), 0)), 0);
  const [tipPct, setTipPct] = useState(18);
  const tip = +(subtotal * tipPct / 100).toFixed(2);
  const tax = +(subtotal * 0.1).toFixed(2);
  const total = +(subtotal + tip + tax).toFixed(2);

  const add = (item: CartItem) => setCart((c) => [...c, { ...item, id: Math.random().toString(36).slice(2) }]);
  const setQty = (id: string, q: number) => setCart((c) => q <= 0 ? c.filter(x => x.id !== id) : c.map(x => x.id === id ? { ...x, qty: q } : x));

  if (stage === 2) return <PublicLayout><TrackingScreen pickup={pickup} onReset={() => { setCart([]); setStage(0); }} /></PublicLayout>;

  return (
    <PublicLayout>
      <section className="max-w-[1500px] mx-auto px-6 md:px-12 pt-10 pb-6">
        <div className="editorial-label mb-3">Order · Pickup & Curbside</div>
        <h1 className="font-serif text-5xl md:text-6xl">Tonight's <em className="italic text-primary">order</em>.</h1>
      </section>

      <section className="max-w-[1500px] mx-auto px-6 md:px-12 pb-6 grid sm:grid-cols-2 gap-4">
        <button onClick={() => setMode("asap")} className={`p-5 border hairline text-left transition-colors ${mode==="asap"?"border-primary bg-secondary/40":""}`}>
          <Clock className="mb-2 text-gold" size={18} />
          <div className="font-serif text-xl">ASAP</div>
          <div className="text-sm text-muted-foreground">Ready in approx. 20–30 minutes.</div>
        </button>
        <button onClick={() => setMode("scheduled")} className={`p-5 border hairline text-left transition-colors ${mode==="scheduled"?"border-primary bg-secondary/40":""}`}>
          <Clock className="mb-2 text-gold" size={18} />
          <div className="font-serif text-xl">Schedule</div>
          <div className="text-sm text-muted-foreground">Pick a time later today or tomorrow.</div>
          {mode==="scheduled" && <input type="datetime-local" className="mt-3 w-full bg-transparent border-0 border-b hairline focus:border-gold focus:outline-none py-1 text-sm" />}
        </button>
      </section>

      <section className="max-w-[1500px] mx-auto px-6 md:px-12 grid lg:grid-cols-[1fr_360px] gap-12 pb-20">
        <div>
          {(["Entrées","Plats","Desserts"] as const).map((cat) => (
            <div key={cat} className="mb-12">
              <div className="editorial-label mb-4">{cat}</div>
              <div className="grid sm:grid-cols-2 gap-x-6 gap-y-8">
                {MENU.filter(m=>m.cat===cat).map((d) => (
                  <button key={d.id} onClick={() => setOpened(d)} className="text-left group">
                    <div className="aspect-[4/3] overflow-hidden mb-3">
                      <img src={d.img} alt={d.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                    </div>
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="font-serif text-xl flex items-center gap-2">
                        {d.name}
                        {d.signature && <span title="Chef's Signature" className="text-gold text-xs">★</span>}
                      </h3>
                      <span className="font-serif text-primary">€{d.price}</span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">{d.note}</p>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <aside className="lg:sticky lg:top-28 self-start border hairline bg-card p-6 max-h-[80vh] overflow-auto">
          <div className="flex items-center gap-2 editorial-label mb-4"><ShoppingBag size={14} /> Your basket</div>
          {cart.length === 0 ? (
            <p className="text-sm text-muted-foreground">Your basket is empty.</p>
          ) : (
            <>
              <ul className="space-y-4 mb-6">
                {cart.map((c) => (
                  <li key={c.id} className="flex gap-3 text-sm">
                    <div className="flex-1">
                      <div className="font-serif text-base">{c.dish.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {[c.temp, ...c.addons, ...c.removes].filter(Boolean).join(" · ") || "Classic"}
                      </div>
                      <div className="mt-2 inline-flex items-center border hairline">
                        <button onClick={()=>setQty(c.id, c.qty-1)} className="px-2 py-1"><Minus size={12} /></button>
                        <span className="px-3 tabular-nums">{c.qty}</span>
                        <button onClick={()=>setQty(c.id, c.qty+1)} className="px-2 py-1"><Plus size={12} /></button>
                      </div>
                    </div>
                    <div className="font-serif">€{c.qty * c.dish.price}</div>
                  </li>
                ))}
              </ul>
              {stage === 0 && (
                <button onClick={()=>setStage(1)} className="w-full rounded-full bg-primary text-primary-foreground py-3 text-xs uppercase tracking-[0.22em] hover:bg-primary/90">
                  Checkout · €{subtotal.toFixed(2)}
                </button>
              )}
              {stage === 1 && (
                <div className="space-y-5">
                  <div>
                    <div className="editorial-label mb-2">Pickup type</div>
                    <div className="grid grid-cols-2 gap-2">
                      <button onClick={()=>setPickup("counter")} className={`p-2 border hairline text-xs uppercase tracking-wider ${pickup==="counter"?"bg-primary text-primary-foreground border-primary":""}`}>Counter</button>
                      <button onClick={()=>setPickup("curbside")} className={`p-2 border hairline text-xs uppercase tracking-wider ${pickup==="curbside"?"bg-primary text-primary-foreground border-primary":""}`}><Car size={12} className="inline mr-1" />Curbside</button>
                    </div>
                  </div>
                  {pickup==="curbside" && (
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <input className={pickupInput} placeholder="Make" />
                      <input className={pickupInput} placeholder="Model" />
                      <input className={pickupInput} placeholder="Color" />
                    </div>
                  )}
                  <div>
                    <div className="editorial-label mb-2">Tip</div>
                    <div className="grid grid-cols-4 gap-2">
                      {[15,18,20,0].map((p)=>(
                        <button key={p} onClick={()=>setTipPct(p)} className={`py-2 text-xs border hairline ${tipPct===p?"bg-primary text-primary-foreground border-primary":""}`}>{p===0?"Custom":`${p}%`}</button>
                      ))}
                    </div>
                  </div>
                  <div className="border-t hairline pt-4 space-y-1 text-sm">
                    <Row label="Subtotal" value={subtotal} />
                    <Row label={`Tip ${tipPct}%`} value={tip} />
                    <Row label="Tax" value={tax} />
                    <div className="flex justify-between font-serif text-lg pt-2">
                      <span>Total</span><span>€{total.toFixed(2)}</span>
                    </div>
                  </div>
                  <button onClick={()=>setStage(2)} className="w-full rounded-full bg-primary text-primary-foreground py-3 text-xs uppercase tracking-[0.22em] hover:bg-primary/90">
                    Place order
                  </button>
                </div>
              )}
            </>
          )}
        </aside>
      </section>

      {opened && <DishModal dish={opened} onClose={()=>setOpened(null)} onAdd={(item)=>{ add(item); setOpened(null); }} />}
    </PublicLayout>
  );
}

const pickupInput = "bg-transparent border-0 border-b hairline focus:border-gold focus:outline-none py-1";

function Row({ label, value }: { label: string; value: number }) {
  return <div className="flex justify-between text-muted-foreground"><span>{label}</span><span>€{value.toFixed(2)}</span></div>;
}

function DishModal({ dish, onClose, onAdd }: { dish: Dish; onClose: () => void; onAdd: (i: CartItem) => void }) {
  const [temp, setTemp] = useState<string | undefined>(dish.temps?.[0]);
  const [addons, setAddons] = useState<string[]>([]);
  const [removes, setRemoves] = useState<string[]>([]);
  const [qty, setQty] = useState(1);
  const toggle = (arr: string[], v: string, set: (a:string[])=>void) => set(arr.includes(v)?arr.filter(x=>x!==v):[...arr,v]);

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-foreground/40 backdrop-blur-sm">
      <div className="bg-card w-full sm:max-w-lg sm:rounded-2xl overflow-hidden max-h-[92vh] flex flex-col">
        <div className="relative aspect-[16/9]">
          <img src={dish.img} alt={dish.name} className="w-full h-full object-cover" />
          <button onClick={onClose} className="absolute top-3 right-3 w-9 h-9 rounded-full bg-card/95 flex items-center justify-center"><X size={16}/></button>
        </div>
        <div className="p-6 overflow-auto">
          <div className="editorial-label mb-1">{dish.cat}</div>
          <h3 className="font-serif text-2xl">{dish.name}</h3>
          <p className="text-sm text-muted-foreground mt-1">{dish.note}</p>

          {dish.temps && (
            <div className="mt-5">
              <div className="editorial-label mb-2">Choose temperature</div>
              <div className="flex flex-wrap gap-2">
                {dish.temps.map((t)=>(
                  <button key={t} onClick={()=>setTemp(t)} className={`px-3 py-1.5 border hairline text-xs ${temp===t?"bg-primary text-primary-foreground border-primary":""}`}>{t}</button>
                ))}
              </div>
            </div>
          )}
          {dish.addons && (
            <div className="mt-5">
              <div className="editorial-label mb-2">Add-ons</div>
              {dish.addons.map(a=>(
                <label key={a.label} className="flex items-center justify-between py-1.5 text-sm">
                  <span className="flex items-center gap-2"><input type="checkbox" checked={addons.includes(a.label)} onChange={()=>toggle(addons,a.label,setAddons)} className="accent-primary" />{a.label}</span>
                  <span className="text-muted-foreground">+€{a.price.toFixed(2)}</span>
                </label>
              ))}
            </div>
          )}
          {dish.removes && (
            <div className="mt-5">
              <div className="editorial-label mb-2">Removals</div>
              <div className="flex flex-wrap gap-2">
                {dish.removes.map(r=>(
                  <button key={r} onClick={()=>toggle(removes,r,setRemoves)} className={`px-3 py-1.5 border hairline text-xs ${removes.includes(r)?"bg-primary text-primary-foreground border-primary":""}`}>{r}</button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-6 flex items-center justify-between">
            <div className="inline-flex items-center border hairline">
              <button onClick={()=>setQty(Math.max(1,qty-1))} className="px-3 py-2"><Minus size={14}/></button>
              <span className="px-4 tabular-nums">{qty}</span>
              <button onClick={()=>setQty(qty+1)} className="px-3 py-2"><Plus size={14}/></button>
            </div>
            <button onClick={()=>onAdd({ id:"", dish, qty, temp, addons, removes })} className="rounded-full bg-primary text-primary-foreground px-6 py-3 text-xs uppercase tracking-[0.22em] hover:bg-primary/90">
              Add · €{(qty*dish.price).toFixed(2)}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function TrackingScreen({ pickup, onReset }: { pickup: "counter" | "curbside"; onReset: () => void }) {
  const steps = [
    { label: "Order Received & Confirmed" },
    { label: "Food is Being Prepared" },
    { label: pickup === "curbside" ? "Ready at your car" : "Ready for pickup at the counter" },
  ];
  const [step, setStep] = useState(0);
  return (
    <section className="max-w-[800px] mx-auto px-6 md:px-12 py-20 text-center">
      <div className="editorial-label mb-3">Order placed</div>
      <h2 className="font-serif text-5xl">Merci.</h2>
      <p className="text-muted-foreground mt-3">We've emailed your receipt. Track your order below.</p>
      <div className="mt-12 space-y-4 text-left">
        {steps.map((s,i)=>(
          <div key={s.label} className={`flex items-center gap-4 p-5 border hairline ${i<=step?"bg-secondary/40 border-primary":""}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs ${i<=step?"bg-primary text-primary-foreground":"bg-secondary"}`}>{i<step ? <Check size={14}/> : i+1}</div>
            <div className="flex-1 font-serif text-lg">{s.label}</div>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-3 justify-center mt-10">
        <button onClick={()=>setStep(Math.min(2,step+1))} className="rounded-full bg-primary text-primary-foreground px-7 py-3 text-xs uppercase tracking-[0.22em]">Advance step (demo)</button>
        {pickup === "curbside" && step >= 1 && (
          <button className="rounded-full border hairline px-7 py-3 text-xs uppercase tracking-[0.22em]">I'm here</button>
        )}
        <button onClick={onReset} className="rounded-full border hairline px-7 py-3 text-xs uppercase tracking-[0.22em]">New order</button>
      </div>
    </section>
  );
}