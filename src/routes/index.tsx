import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  Phone,
  MapPin,
  Clock,
  Instagram,
  Facebook,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Star,
  Play,
  Menu as MenuIcon,
  X,
} from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Maison — Modern French Dining in Downtown" },
      {
        name: "description",
        content:
          "Maison is a wood-fired French kitchen in the heart of downtown. Reserve a table, order online, or join our chef's table tasting club.",
      },
    ],
  }),
  component: Home,
});

const DISHES = [
  {
    name: "Filet de Bœuf",
    note: "Bordelaise, smoked marrow, charred shallot",
    price: "€38",
    img: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Risotto Truffe Noire",
    note: "Carnaroli, Périgord truffle, aged parmesan",
    price: "€32",
    img: "https://images.unsplash.com/photo-1476124369491-e7addf5db371?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Sole Meunière",
    note: "Brown butter, capers, lemon confit",
    price: "€36",
    img: "https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Tarte aux Pommes",
    note: "Calvados ice cream, honeycomb",
    price: "€14",
    img: "https://images.unsplash.com/photo-1568571780765-9276ac8b75a2?auto=format&fit=crop&w=900&q=80",
  },
];

const REVIEWS = [
  {
    text:
      "Quiet, exact, and unforgettable. The bordelaise alone is worth the journey.",
    name: "Camille R.",
    source: "Le Fooding",
  },
  {
    text:
      "A house with conviction. Every plate feels written, not assembled.",
    name: "Mateo D.",
    source: "Time Out",
  },
  {
    text:
      "The room hums with intention. We came for dinner and stayed for the close.",
    name: "Helena V.",
    source: "Guest, Oct 2026",
  },
  {
    text: "Best Sunday ritual in the city — slow mornings start here.",
    name: "Owen K.",
    source: "Guest, Sep 2026",
  },
  {
    text:
      "Service that disappears, food that lingers. A grown-up love letter to Paris.",
    name: "Sophie A.",
    source: "Condé Nast",
  },
];

function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <AnnouncementBar />
      <SiteHeader />
      <Hero />
      <Hook />
      <ActionBlocks />
      <FeaturedDishes />
      <SignatureEditorial />
      <LifeAtMaison />
      <ReviewsCarousel />
      <ReserveStrip />
      <SiteFooter />
    </div>
  );
}

/* ---------- Header / Announcement ---------- */

function AnnouncementBar() {
  return (
    <div className="bg-primary text-primary-foreground text-[11px] tracking-[0.24em] uppercase text-center py-2 font-medium">
      <span className="hidden sm:inline">
        Join us for the Winter Chef's Table — bookings now open ·{" "}
      </span>
      <a href="#reserve" className="underline underline-offset-4 decoration-gold/70">
        Reserve a seat
      </a>
    </div>
  );
}

function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 transition-all ${
        scrolled ? "bg-background/95 backdrop-blur border-b hairline" : "bg-background"
      }`}
    >
      <div className="grid grid-cols-3 items-center px-5 md:px-10 py-4">
        <nav className="flex items-center gap-7 text-[12px] uppercase tracking-[0.18em] text-foreground/80">
          <button
            onClick={() => setOpen((v) => !v)}
            className="md:hidden p-1 -ml-1"
            aria-label="Toggle menu"
          >
            {open ? <X size={18} /> : <MenuIcon size={18} />}
          </button>
          <Link to="/carte" className="hidden md:inline hover:text-primary">Menu</Link>
          <Link to="/events" className="hidden md:inline hover:text-primary">Events</Link>
          <a href="#story" className="hidden md:inline hover:text-primary">About</a>
          <a href="#visit" className="hidden md:inline hover:text-primary">Visit</a>
          <a
            href="tel:+33123456789"
            className="hidden lg:inline-flex items-center gap-2 hover:text-primary"
          >
            <Phone size={13} /> +33 1 23 45 67 89
          </a>
        </nav>

        <Link to="/" className="text-center">
          <div className="font-serif text-2xl md:text-3xl tracking-wide text-primary">
            Maison
          </div>
          <div className="text-[9px] tracking-[0.4em] uppercase opacity-60 -mt-0.5">
            Restaurant · Est. 1998
          </div>
        </Link>

        <div className="flex items-center justify-end gap-3 md:gap-5">
          <Link
            to="/login"
            className="hidden md:inline text-[11px] uppercase tracking-[0.2em] text-foreground/70 hover:text-primary"
          >
            Sign in
          </Link>
          <Link
            to="/reserve"
            className="rounded-full bg-primary text-primary-foreground px-4 md:px-6 py-2.5 text-[11px] uppercase tracking-[0.2em] hover:bg-primary/90 transition-colors"
          >
            Book a Table
          </Link>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t hairline px-6 py-4 space-y-3 text-sm uppercase tracking-[0.18em]">
          <Link to="/carte" onClick={() => setOpen(false)} className="block">Menu</Link>
          <Link to="/reserve" onClick={() => setOpen(false)} className="block">Reserve</Link>
          <Link to="/order" onClick={() => setOpen(false)} className="block">Order Pickup</Link>
          <Link to="/events" onClick={() => setOpen(false)} className="block">Private Events</Link>
          <Link to="/login" onClick={() => setOpen(false)} className="block">Sign in</Link>
        </div>
      )}
    </header>
  );
}

/* ---------- Hero ---------- */

function Hero() {
  return (
    <section className="relative min-h-[88vh] overflow-hidden">
      <video
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        poster="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=2000&q=80"
        className="absolute inset-0 w-full h-full object-cover"
        src="https://videos.pexels.com/video-files/4253014/4253014-uhd_2560_1440_25fps.mp4"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-primary/30 via-primary/10 to-primary/70" />
      <div className="relative z-10 max-w-[1500px] mx-auto px-6 md:px-12 pt-24 md:pt-32 pb-20">
        <div className="text-primary-foreground/80 editorial-label !text-primary-foreground/70 mb-6">
          Signature Collection · Hiver 2026
        </div>
        <h1 className="font-serif text-primary-foreground leading-[0.95] text-6xl md:text-8xl xl:text-[10rem] max-w-5xl">
          Wood-fired
          <br />
          <em className="italic font-normal text-gold">French</em> in the
          <br />
          heart of downtown.
        </h1>
        <p className="mt-10 max-w-md text-primary-foreground/85 text-base md:text-lg leading-relaxed">
          A quiet kitchen with a loud point of view. Seasonal plates,
          natural wines, and a room that hums until late.
        </p>
        <div className="mt-10 flex flex-wrap items-center gap-4">
          <Link
            to="/reserve"
            className="rounded-full bg-cream text-primary px-8 py-4 text-xs uppercase tracking-[0.22em] hover:bg-cream/90 transition-colors"
          >
            Reserve a Table
          </Link>
          <Link
            to="/order"
            className="rounded-full border border-cream/60 text-cream px-8 py-4 text-xs uppercase tracking-[0.22em] hover:bg-cream/10 transition-colors"
          >
            Order Online
          </Link>
        </div>
      </div>
      <div className="absolute bottom-6 right-6 z-10 hidden md:block text-primary-foreground/70 text-[10px] tracking-[0.4em] uppercase">
        Scroll · The House Edit
      </div>
    </section>
  );
}

/* ---------- Hook ---------- */

function Hook() {
  return (
    <section className="px-6 md:px-12 py-24 md:py-32 max-w-[1100px] mx-auto text-center">
      <div className="editorial-label mb-6">The House</div>
      <p className="font-serif text-3xl md:text-5xl leading-[1.15] text-foreground">
        A modern <em className="italic text-primary">brasserie</em> built around
        live fire, French technique, and ingredients sourced within a
        <em className="italic text-primary"> day's drive</em> of the city.
      </p>
      <p className="mt-8 text-muted-foreground max-w-2xl mx-auto">
        We are a 42-seat dining room with an open kitchen, a natural-wine
        cellar, and a small chef's counter. Lunch service Thursday through
        Sunday; dinner nightly.
      </p>
    </section>
  );
}

/* ---------- Direct Action Blocks ---------- */

function ActionBlocks() {
  const items = [
    {
      tag: "01",
      label: "View the Menu",
      blurb: "The full carte, by the season.",
      img: "https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=1200&q=80",
      href: "/carte",
    },
    {
      tag: "02",
      label: "Order Pickup",
      blurb: "House classics, ready when you are.",
      img: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=1200&q=80",
      href: "/order",
    },
    {
      tag: "03",
      label: "Private Events",
      blurb: "Banquets, buyouts & chef's table.",
      img: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1200&q=80",
      href: "/events",
    },
  ];
  return (
    <section className="px-6 md:px-12 pb-24 max-w-[1500px] mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-border/60 border hairline">
        {items.map((i) => (
          <Link
            key={i.label}
            to={i.href}
            className="group relative aspect-[4/5] md:aspect-[3/4] overflow-hidden bg-card"
          >
            <img
              src={i.img}
              alt=""
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-primary/80 via-primary/20 to-transparent" />
            <div className="relative h-full flex flex-col justify-between p-7 text-primary-foreground">
              <div className="font-serif italic text-cream/80">{i.tag}</div>
              <div>
                <div className="font-serif text-3xl md:text-4xl mb-2">{i.label}</div>
                <div className="flex items-center justify-between">
                  <span className="text-sm opacity-90">{i.blurb}</span>
                  <ArrowUpRight size={18} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

/* ---------- Featured Dishes ---------- */

function FeaturedDishes() {
  return (
    <section id="menu" className="px-6 md:px-12 py-24 md:py-32 max-w-[1500px] mx-auto">
      <div className="flex items-end justify-between mb-12 gap-6 flex-wrap">
        <div>
          <div className="editorial-label mb-3">Chef's Selection</div>
          <h2 className="font-serif text-5xl md:text-6xl leading-[1.05]">
            Curated <em className="italic text-primary">Essentials</em>
          </h2>
        </div>
        <Link
          to="/carte"
          className="text-xs uppercase tracking-[0.22em] text-primary hover:gap-3 inline-flex items-center gap-2 transition-all"
        >
          See the full carte <ArrowUpRight size={14} />
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-border/60 border hairline">
        {DISHES.map((d) => (
          <article key={d.name} className="bg-card group">
            <div className="aspect-[4/5] overflow-hidden bg-secondary">
              <img
                src={d.img}
                alt={d.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
            </div>
            <div className="p-5 md:p-7">
              <div className="editorial-label mb-2">Maison</div>
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="font-serif text-lg md:text-xl">{d.name}</h3>
                <span className="font-serif text-primary">{d.price}</span>
              </div>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                {d.note}
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

/* ---------- Signature editorial (burgundy band) ---------- */

function SignatureEditorial() {
  return (
    <section className="relative bg-primary text-primary-foreground py-24 md:py-32 overflow-hidden">
      <div className="absolute inset-y-0 left-0 hidden md:flex items-center font-serif text-[18vw] leading-none text-cream/5 select-none px-6">
        The
      </div>
      <div className="absolute inset-y-0 right-0 hidden md:flex items-center font-serif text-[18vw] leading-none text-cream/5 select-none px-6">
        Art
      </div>
      <div className="relative max-w-3xl mx-auto px-6 text-center">
        <div className="rounded-[40%/8%] overflow-hidden border border-cream/15 mx-auto max-w-md aspect-[3/4] bg-cream/5">
          <img
            src="https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=900&q=80"
            alt="Chef plating"
            className="w-full h-full object-cover"
          />
        </div>
        <p className="editorial-label !text-cream/70 mt-10">
          Crafting more than just a meal.
        </p>
        <p className="mt-4 font-serif text-2xl md:text-3xl leading-snug max-w-2xl mx-auto">
          A silent statement of your evening — blending meticulous detail with
          the rhythm of a room you'd rather not leave.
        </p>
      </div>
    </section>
  );
}

/* ---------- Life at Maison (inspired by photo 9) ---------- */

function LifeAtMaison() {
  return (
    <section id="story" className="px-6 md:px-12 py-24 md:py-32 max-w-[1500px] mx-auto relative">
      <div className="absolute top-0 left-0 -translate-x-1 h-full hidden lg:flex items-center pointer-events-none">
        <div className="font-serif text-foreground/10 text-[9rem] leading-none tracking-tight -rotate-90 origin-top-left translate-x-12 translate-y-[28rem] whitespace-nowrap">
          STYLE · REAL VOICES
        </div>
      </div>

      <div className="flex items-end justify-between mb-10 gap-6 flex-wrap pl-0 lg:pl-24">
        <div>
          <div className="editorial-label mb-3">New Season Campaign</div>
          <h2 className="font-serif text-4xl md:text-5xl">
            Life in <em className="italic text-primary">#Maison</em>
          </h2>
        </div>
        <a href="#gallery" className="text-xs uppercase tracking-[0.22em] text-foreground underline underline-offset-8 decoration-gold">
          View Gallery
        </a>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:pl-24">
        <div className="lg:row-span-2 relative aspect-[4/5] lg:aspect-auto overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1200&q=80"
            alt=""
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-primary/70 to-transparent" />
          <div className="absolute bottom-6 left-6 right-6 text-primary-foreground">
            <div className="editorial-label !text-primary-foreground/80 mb-1">The Sunday Ritual</div>
            <div className="font-serif text-2xl md:text-3xl">Slow mornings start here.</div>
          </div>
        </div>
        <div className="aspect-[5/4] overflow-hidden">
          <img src="https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=900&q=80" alt="" className="w-full h-full object-cover" />
        </div>
        <div className="aspect-[5/4] overflow-hidden">
          <img src="https://images.unsplash.com/photo-1551218808-94e220e084d2?auto=format&fit=crop&w=900&q=80" alt="" className="w-full h-full object-cover" />
        </div>
        <div className="lg:col-span-2 aspect-[16/7] overflow-hidden">
          <img src="https://images.unsplash.com/photo-1466637574441-749b8f19452f?auto=format&fit=crop&w=1400&q=80" alt="" className="w-full h-full object-cover" />
        </div>
      </div>

      <div className="mt-16 lg:pl-24 flex items-center gap-6 text-muted-foreground">
        <button className="p-3 border hairline rounded-full hover:bg-secondary transition-colors" aria-label="Watch the film">
          <Play size={14} />
        </button>
        <span className="editorial-label">Inside the atelier · Watch film</span>
      </div>
    </section>
  );
}

/* ---------- Reviews carousel ---------- */

function ReviewsCarousel() {
  const [i, setI] = useState(0);
  const next = () => setI((i + 1) % REVIEWS.length);
  const prev = () => setI((i - 1 + REVIEWS.length) % REVIEWS.length);
  useEffect(() => {
    const t = setInterval(next, 6000);
    return () => clearInterval(t);
  });

  const r = REVIEWS[i];
  return (
    <section className="bg-secondary/50 border-y hairline py-24 md:py-28 px-6 md:px-12">
      <div className="max-w-3xl mx-auto text-center">
        <div className="flex items-center justify-center gap-1 text-gold mb-8">
          {[0, 1, 2, 3, 4].map((s) => (
            <Star key={s} size={14} fill="currentColor" strokeWidth={0} />
          ))}
        </div>
        <blockquote className="font-serif text-3xl md:text-4xl leading-[1.2] text-foreground">
          <em className="italic font-normal text-primary">"</em>
          {r.text}
          <em className="italic font-normal text-primary">"</em>
        </blockquote>
        <div className="mt-8 text-sm tracking-[0.2em] uppercase text-muted-foreground">
          {r.name} · {r.source}
        </div>

        <div className="mt-10 flex items-center justify-center gap-3">
          <button onClick={prev} className="p-3 border hairline rounded-full hover:bg-background transition-colors" aria-label="Previous">
            <ChevronLeft size={14} />
          </button>
          <div className="text-xs font-serif text-muted-foreground tabular-nums">
            {String(i + 1).padStart(2, "0")} / {String(REVIEWS.length).padStart(2, "0")}
          </div>
          <button onClick={next} className="p-3 border hairline rounded-full hover:bg-background transition-colors" aria-label="Next">
            <ChevronRight size={14} />
          </button>
        </div>
      </div>
    </section>
  );
}

/* ---------- Reserve strip ---------- */

function ReserveStrip() {
  return (
    <section id="reserve" className="px-6 md:px-12 py-24 md:py-32 max-w-[1500px] mx-auto">
      <div className="grid md:grid-cols-2 gap-0 border hairline">
        <div className="relative min-h-[360px]">
          <img
            src="https://images.unsplash.com/photo-1592861956120-e524fc739696?auto=format&fit=crop&w=1200&q=80"
            alt=""
            className="absolute inset-0 w-full h-full object-cover"
          />
        </div>
        <div className="p-10 md:p-14 bg-card">
          <div className="editorial-label mb-4">Reserve · Pickup · Events</div>
          <h3 className="font-serif text-4xl md:text-5xl leading-[1.05] mb-6">
            Tonight, or any <em className="italic text-primary">night</em>.
          </h3>
          <p className="text-muted-foreground mb-8 max-w-md">
            Book a table, schedule a pickup, or enquire about private dining,
            the chef's counter, and our seasonal Dinner Club.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link to="/reserve" className="rounded-full bg-primary text-primary-foreground px-7 py-3.5 text-xs uppercase tracking-[0.22em] hover:bg-primary/90">
              Book a Table
            </Link>
            <Link to="/order" className="rounded-full border hairline px-7 py-3.5 text-xs uppercase tracking-[0.22em] hover:bg-secondary">
              Order Pickup
            </Link>
            <Link to="/events" className="rounded-full border hairline px-7 py-3.5 text-xs uppercase tracking-[0.22em] hover:bg-secondary">
              Private Events
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Footer ---------- */

function SiteFooter() {
  return (
    <footer id="visit" className="bg-primary text-primary-foreground">
      <div className="max-w-[1500px] mx-auto px-6 md:px-12 py-16 grid md:grid-cols-4 gap-10">
        <div>
          <div className="font-serif text-3xl">Maison</div>
          <div className="text-[10px] tracking-[0.4em] uppercase opacity-60 mt-1">
            Restaurant · Est. 1998
          </div>
          <p className="mt-6 text-sm opacity-80 leading-relaxed max-w-xs">
            A wood-fired French kitchen in the heart of downtown — quiet,
            exact, and unmistakably alive.
          </p>
        </div>

        <div>
          <div className="editorial-label !text-cream/70 mb-4">Visit</div>
          <ul className="space-y-3 text-sm">
            <li className="flex gap-2"><MapPin size={14} className="mt-0.5 opacity-80" /> 12 rue de l'Atelier, 75003 Paris</li>
            <li className="flex gap-2"><Phone size={14} className="mt-0.5 opacity-80" /> +33 1 23 45 67 89</li>
            <li className="flex gap-2"><Clock size={14} className="mt-0.5 opacity-80" /> Open tonight · 18:00 — 23:30</li>
          </ul>
        </div>

        <div>
          <div className="editorial-label !text-cream/70 mb-4">House</div>
          <ul className="space-y-2 text-sm">
            <li><Link to="/carte" className="hover:underline">Menu</Link></li>
            <li><a href="#story" className="hover:underline">Our Story</a></li>
            <li><Link to="/events" className="hover:underline">Private Events</Link></li>
            <li><Link to="/reserve" className="hover:underline">Reserve</Link></li>
            <li><Link to="/login" className="hover:underline">Staff Sign in</Link></li>
          </ul>
        </div>

        <div>
          <div className="editorial-label !text-cream/70 mb-4">The List</div>
          <p className="text-sm opacity-80 mb-3">
            Secret menus, chef's table drops, and seasonal pop-ups.
          </p>
          <form
            onSubmit={(e) => e.preventDefault()}
            className="flex items-center border-b border-cream/30 focus-within:border-gold"
          >
            <input
              type="email"
              placeholder="your@email.com"
              className="flex-1 bg-transparent py-2 text-sm placeholder:text-cream/40 focus:outline-none"
            />
            <button className="text-xs uppercase tracking-[0.22em] text-gold hover:text-cream">
              Join
            </button>
          </form>
          <div className="flex items-center gap-4 mt-6 opacity-80">
            <a href="#" aria-label="Instagram"><Instagram size={16} /></a>
            <a href="#" aria-label="Facebook"><Facebook size={16} /></a>
          </div>
        </div>
      </div>

      <div className="border-t border-cream/10">
        <div className="max-w-[1500px] mx-auto px-6 md:px-12 py-6 flex flex-wrap items-center justify-between gap-4 text-[11px] uppercase tracking-[0.22em] opacity-70">
          <div>© 2026 Maison Restaurant · All rights reserved</div>
          <div className="flex gap-6">
            <a href="#" className="hover:opacity-100">Privacy</a>
            <a href="#" className="hover:opacity-100">Terms</a>
            <a href="#" className="hover:opacity-100">Accessibility</a>
          </div>
        </div>
      </div>
    </footer>
  );
}