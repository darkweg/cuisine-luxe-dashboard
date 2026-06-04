import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Check, Download, ArrowRight } from "lucide-react";
import { PublicLayout } from "@/components/public-layout";

export const Route = createFileRoute("/events")({
  head: () => ({
    meta: [
      { title: "Private Events & Banquets — Maison" },
      { name: "description", content: "Plan a private dinner, corporate luncheon, or full buyout at Maison. Request a proposal and download our digital brochure." },
      { property: "og:title", content: "Private Events — Maison" },
      { property: "og:description", content: "Banquets, weddings, full buyouts." },
      { property: "og:image", content: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1600&q=80" },
    ],
  }),
  component: EventsPage,
});

const STEPS = ["Date & Type", "Menu & Bar", "AV & Setup", "Contact"];

function EventsPage() {
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const next = () => setStep((s) => Math.min(STEPS.length - 1, s + 1));
  const prev = () => setStep((s) => Math.max(0, s - 1));

  return (
    <PublicLayout>
      <section className="relative h-[48vh] min-h-[360px] overflow-hidden">
        <img src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1800&q=80" alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-primary/65" />
        <div className="relative z-10 max-w-[1200px] mx-auto px-6 md:px-12 h-full flex flex-col justify-end pb-14 text-primary-foreground">
          <div className="text-[10px] tracking-[0.4em] uppercase opacity-80 mb-3">Private Dining · Events · Buyouts</div>
          <h1 className="font-serif text-5xl md:text-7xl leading-[0.95] max-w-3xl">
            The house, <em className="italic text-gold">privately</em> yours.
          </h1>
          <p className="mt-5 max-w-xl opacity-90">Two private rooms, a chef's counter for sixteen, and full buyouts up to 92 guests. We'll tailor every detail.</p>
        </div>
      </section>

      <section className="max-w-[1200px] mx-auto px-6 md:px-12 py-14 grid lg:grid-cols-3 gap-px bg-border/60 border hairline">
        {[
          { title: "Salon Bordeaux", cap: "Up to 24 seated · 36 standing", img: "https://images.unsplash.com/photo-1592861956120-e524fc739696?auto=format&fit=crop&w=900&q=80" },
          { title: "L'Atelier", cap: "Up to 12 · Chef's counter", img: "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=900&q=80" },
          { title: "Full Buyout", cap: "Up to 92 · The entire house", img: "https://images.unsplash.com/photo-1466637574441-749b8f19452f?auto=format&fit=crop&w=900&q=80" },
        ].map((r) => (
          <div key={r.title} className="bg-card">
            <div className="aspect-[4/3] overflow-hidden"><img src={r.img} alt="" className="w-full h-full object-cover" /></div>
            <div className="p-6">
              <div className="font-serif text-2xl">{r.title}</div>
              <div className="text-sm text-muted-foreground mt-1">{r.cap}</div>
            </div>
          </div>
        ))}
      </section>

      <section id="rfq" className="max-w-[1100px] mx-auto px-6 md:px-12 pb-24">
        <div className="grid lg:grid-cols-[1fr_2fr] gap-12">
          <div>
            <div className="editorial-label mb-3">Request a Proposal</div>
            <h2 className="font-serif text-4xl md:text-5xl leading-[1.05]">A four-step <em className="italic text-primary">enquiry</em>.</h2>
            <p className="mt-4 text-muted-foreground">Our Events Coordinator replies within one business day with a tailored proposal and our pricing brochure.</p>
            <ol className="mt-8 space-y-3 text-sm">
              {STEPS.map((s, i) => (
                <li key={s} className={`flex items-center gap-3 ${i <= step ? "text-foreground" : "text-muted-foreground"}`}>
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] ${i < step ? "bg-gold text-primary" : i === step ? "bg-primary text-primary-foreground" : "bg-secondary"}`}>{i+1}</span>
                  {s}
                </li>
              ))}
            </ol>
          </div>

          <div className="border hairline p-8 bg-card">
            {done ? (
              <div className="text-center py-10">
                <div className="w-12 h-12 rounded-full bg-gold/20 text-gold flex items-center justify-center mx-auto mb-5"><Check /></div>
                <h3 className="font-serif text-3xl mb-2">Merci — enquiry received.</h3>
                <p className="text-muted-foreground mb-6">Our Events Coordinator will reply within one business day.</p>
                <a href="#" className="inline-flex items-center gap-2 rounded-full bg-primary text-primary-foreground px-7 py-3 text-xs uppercase tracking-[0.22em] hover:bg-primary/90">
                  <Download size={14} /> Download our brochure (PDF)
                </a>
              </div>
            ) : (
              <form onSubmit={(e)=>{e.preventDefault(); if(step===STEPS.length-1) setDone(true); else next();}} className="space-y-6">
                {step === 0 && (
                  <>
                    <div className="grid sm:grid-cols-2 gap-5">
                      <Field label="Preferred date"><input required type="date" className={input} /></Field>
                      <Field label="Alternative date"><input type="date" className={input} /></Field>
                      <Field label="Event type">
                        <select className={input}><option>Corporate Luncheon</option><option>Wedding Reception</option><option>Rehearsal Dinner</option><option>Holiday Party</option><option>Birthday</option><option>Full Buyout</option></select>
                      </Field>
                      <Field label="Guest count"><input required type="number" min={8} className={input} placeholder="e.g. 24" /></Field>
                      <Field label="Time block">
                        <select className={input}><option>Morning / Brunch</option><option>Afternoon</option><option>Evening</option><option>Full Night Buyout</option></select>
                      </Field>
                      <Field label="Room preference">
                        <select className={input}><option>No preference</option><option>Salon Bordeaux</option><option>L'Atelier</option><option>Full Buyout</option></select>
                      </Field>
                    </div>
                  </>
                )}
                {step === 1 && (
                  <>
                    <div>
                      <div className="editorial-label mb-3">Food style</div>
                      <div className="grid sm:grid-cols-3 gap-2">
                        {["Plated 3-Course", "Family Style", "Passed Hors d'oeuvres"].map(o => <ToggleChip key={o} label={o} />)}
                      </div>
                    </div>
                    <div>
                      <div className="editorial-label mb-3">Bar package</div>
                      <div className="grid sm:grid-cols-3 gap-2">
                        {["Open Bar (Premium)", "Beer & Wine", "Cash Bar"].map(o => <ToggleChip key={o} label={o} />)}
                      </div>
                    </div>
                    <Field label="Dietary requirements"><textarea className={input} rows={3} placeholder="Allergies, vegetarian guests, etc." /></Field>
                  </>
                )}
                {step === 2 && (
                  <div className="space-y-3">
                    {["Microphone & Speakers", "Projector & Screen", "Podium / Stage", "Wi-Fi for Guests", "Live Music Setup", "Custom Floral"].map(o => (
                      <label key={o} className="flex items-center justify-between border hairline p-4">
                        <span className="text-sm">{o}</span>
                        <input type="checkbox" className="accent-primary w-5 h-5" />
                      </label>
                    ))}
                  </div>
                )}
                {step === 3 && (
                  <div className="grid sm:grid-cols-2 gap-5">
                    <Field label="Full name"><input required className={input} /></Field>
                    <Field label="Company (optional)"><input className={input} /></Field>
                    <Field label="Email"><input required type="email" className={input} /></Field>
                    <Field label="Phone"><input required type="tel" className={input} /></Field>
                    <div className="sm:col-span-2"><Field label="Anything else we should know?"><textarea className={input} rows={3} /></Field></div>
                  </div>
                )}

                <div className="flex justify-between items-center pt-2">
                  <button type="button" onClick={prev} disabled={step===0} className="text-xs uppercase tracking-[0.22em] text-muted-foreground disabled:opacity-30">Back</button>
                  <button type="submit" className="inline-flex items-center gap-2 rounded-full bg-primary text-primary-foreground px-7 py-3 text-xs uppercase tracking-[0.22em] hover:bg-primary/90">
                    {step === STEPS.length - 1 ? "Submit enquiry" : <>Continue <ArrowRight size={14} /></>}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}

const input = "w-full bg-transparent border-0 border-b hairline focus:border-gold focus:outline-none py-2 text-sm";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block"><div className="editorial-label mb-2">{label}</div>{children}</label>;
}

function ToggleChip({ label }: { label: string }) {
  const [on, setOn] = useState(false);
  return (
    <button type="button" onClick={()=>setOn(!on)} className={`p-3 border hairline text-xs uppercase tracking-wider text-left ${on?"bg-primary text-primary-foreground border-primary":""}`}>
      {label}
    </button>
  );
}