import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Calendar, Users, Clock, Sparkles, Check } from "lucide-react";
import { PublicLayout } from "@/components/public-layout";

export const Route = createFileRoute("/reserve")({
  head: () => ({
    meta: [
      { title: "Reserve a Table — Maison" },
      { name: "description", content: "Book a table at Maison. Live availability, instant confirmation, and optional deposit hold for peak nights." },
      { property: "og:title", content: "Reserve a Table — Maison" },
      { property: "og:description", content: "Live availability and instant confirmation." },
    ],
  }),
  component: ReservePage,
});

const TIMES = ["18:00", "18:15", "18:30", "18:45", "19:00", "19:15", "19:30", "19:45", "20:00", "20:30", "21:00", "21:30"];
const SOLD_OUT = new Set(["19:30", "20:00"]);

function ReservePage() {
  const today = new Date().toISOString().slice(0, 10);
  const [date, setDate] = useState(today);
  const [party, setParty] = useState(2);
  const [time, setTime] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const largeParty = party >= 9;

  return (
    <PublicLayout>
      <section className="relative h-[42vh] min-h-[320px] overflow-hidden">
        <img src="https://images.unsplash.com/photo-1592861956120-e524fc739696?auto=format&fit=crop&w=1800&q=80" alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-primary/60" />
        <div className="relative z-10 max-w-[1100px] mx-auto px-6 md:px-12 h-full flex flex-col justify-end pb-12 text-primary-foreground">
          <div className="text-[10px] tracking-[0.4em] uppercase opacity-80 mb-3">Reserve · Book the House</div>
          <h1 className="font-serif text-5xl md:text-7xl leading-[0.95]">
            Book a <em className="italic text-gold">table</em>.
          </h1>
        </div>
      </section>

      <section className="max-w-[1100px] mx-auto px-6 md:px-12 py-14 grid lg:grid-cols-[1.2fr_1fr] gap-12">
        <div>
          {done ? <Confirmation date={date} time={time!} party={party} onReset={() => setDone(false)} /> : (
            <form
              onSubmit={(e) => { e.preventDefault(); if (time && !largeParty) setDone(true); }}
              className="space-y-10"
            >
              <div className="grid sm:grid-cols-3 gap-6">
                <Field icon={<Calendar size={14} />} label="Date">
                  <input type="date" value={date} min={today} onChange={(e) => setDate(e.target.value)} className={inputCls} />
                </Field>
                <Field icon={<Users size={14} />} label="Party">
                  <select value={party} onChange={(e) => setParty(Number(e.target.value))} className={inputCls}>
                    {[1,2,3,4,5,6,7,8,9].map((n) => <option key={n} value={n}>{n === 9 ? "9+ guests" : `${n} guest${n>1?"s":""}`}</option>)}
                  </select>
                </Field>
                <Field icon={<Clock size={14} />} label="Service">
                  <select className={inputCls}><option>Dinner</option><option>Lunch (Thu–Sun)</option></select>
                </Field>
              </div>

              {largeParty ? (
                <div className="border hairline p-6 bg-secondary/40">
                  <div className="editorial-label mb-2">Large Party</div>
                  <p className="text-sm text-foreground/80">
                    For parties larger than 8, please contact our Events Coordinator. We will tailor a dedicated experience — private dining, set menu, and beverage pairing.
                  </p>
                  <a href="/events" className="mt-4 inline-block text-xs uppercase tracking-[0.22em] text-primary underline underline-offset-8 decoration-gold">
                    Open the Events enquiry →
                  </a>
                </div>
              ) : (
                <div>
                  <div className="editorial-label mb-4">Available times</div>
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                    {TIMES.map((t) => {
                      const out = SOLD_OUT.has(t);
                      const active = time === t;
                      return (
                        <button
                          type="button"
                          key={t}
                          disabled={out}
                          onClick={() => setTime(t)}
                          className={`py-3 text-sm border hairline tracking-wider transition-colors ${
                            out ? "opacity-30 line-through cursor-not-allowed" :
                            active ? "bg-primary text-primary-foreground border-primary" :
                            "hover:bg-secondary"
                          }`}
                        >{t}</button>
                      );
                    })}
                  </div>
                </div>
              )}

              {!largeParty && (
                <>
                  <div className="grid sm:grid-cols-2 gap-6">
                    <Field label="Full name"><input required className={inputCls} placeholder="Jane Dupont" /></Field>
                    <Field label="Phone (SMS opt-in)"><input required type="tel" className={inputCls} placeholder="+33 6 12 34 56 78" /></Field>
                    <Field label="Email"><input required type="email" className={inputCls} placeholder="jane@example.com" /></Field>
                    <Field label="Occasion">
                      <select className={inputCls}><option>None</option><option>Birthday</option><option>Anniversary</option><option>Date Night</option><option>Business Dinner</option></select>
                    </Field>
                    <Field label="Seating preference">
                      <select className={inputCls}><option>Dining Room</option><option>Bar</option><option>Patio / Outdoor</option><option>High-Top</option></select>
                    </Field>
                    <Field label="Dietary notes / allergies"><input className={inputCls} placeholder="e.g. shellfish allergy" /></Field>
                  </div>
                  <label className="flex items-start gap-3 text-sm text-foreground/75">
                    <input type="checkbox" defaultChecked className="mt-1 accent-primary" />
                    <span>Authorize a card hold (€25 / guest, charged only on no-show or late cancellation within 24h).</span>
                  </label>
                  <button type="submit" disabled={!time} className="w-full rounded-full bg-primary text-primary-foreground py-4 text-xs uppercase tracking-[0.22em] disabled:opacity-40 hover:bg-primary/90">
                    Confirm reservation
                  </button>
                </>
              )}
            </form>
          )}
        </div>

        <aside className="space-y-6 lg:border-l lg:pl-12 hairline">
          <div>
            <div className="editorial-label mb-3">What to expect</div>
            <ul className="space-y-3 text-sm text-foreground/80">
              <Bullet>Instant email + SMS confirmation with calendar invite.</Bullet>
              <Bullet>Modify or cancel any time from your confirmation link.</Bullet>
              <Bullet>A reminder SMS 24h prior — reply 1 to confirm, 2 to cancel.</Bullet>
              <Bullet>Card hold only — never charged on time.</Bullet>
            </ul>
          </div>
          <div className="bg-secondary/40 p-6 border hairline">
            <Sparkles className="text-gold mb-3" size={18} />
            <div className="font-serif text-xl mb-1">Chef's Counter</div>
            <p className="text-sm text-muted-foreground">Eight seats facing the open kitchen. 7-course tasting, €165 / guest. Reserve up to 60 days in advance.</p>
          </div>
        </aside>
      </section>
    </PublicLayout>
  );
}

const inputCls = "w-full bg-transparent border-0 border-b hairline focus:border-gold focus:outline-none py-2 text-sm";

function Field({ label, icon, children }: { label: string; icon?: React.ReactNode; children: React.ReactNode }) {
  return (
    <label className="block">
      <div className="editorial-label mb-2 flex items-center gap-2">{icon}{label}</div>
      {children}
    </label>
  );
}

function Bullet({ children }: { children: React.ReactNode }) {
  return <li className="flex gap-2"><Check size={14} className="text-gold mt-1 shrink-0" /><span>{children}</span></li>;
}

function Confirmation({ date, time, party, onReset }: { date: string; time: string; party: number; onReset: () => void }) {
  return (
    <div className="border hairline p-10 text-center">
      <div className="w-12 h-12 rounded-full bg-gold/20 text-gold flex items-center justify-center mx-auto mb-5"><Check /></div>
      <div className="editorial-label mb-3">Reservation confirmed</div>
      <h3 className="font-serif text-3xl mb-3">À très bientôt.</h3>
      <p className="text-muted-foreground">Table for {party} on {date} at {time}. We've sent a confirmation to your email and phone.</p>
      <button onClick={onReset} className="mt-8 text-xs uppercase tracking-[0.22em] text-primary underline underline-offset-8 decoration-gold">Make another booking</button>
    </div>
  );
}