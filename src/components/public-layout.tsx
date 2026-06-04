import { Link } from "@tanstack/react-router";
import { Phone, MapPin, Clock, Instagram, Facebook } from "lucide-react";
import type { ReactNode } from "react";

export function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <div className="bg-primary text-primary-foreground text-[11px] tracking-[0.24em] uppercase text-center py-2 font-medium">
        Maison · A wood-fired French kitchen
      </div>
      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur border-b hairline">
        <div className="grid grid-cols-3 items-center px-5 md:px-10 py-4">
          <nav className="flex items-center gap-6 text-[12px] uppercase tracking-[0.18em] text-foreground/80">
            <Link to="/carte" className="hidden md:inline hover:text-primary">Menu</Link>
            <Link to="/order" className="hidden md:inline hover:text-primary">Order</Link>
            <Link to="/events" className="hidden md:inline hover:text-primary">Events</Link>
            <a href="tel:+33123456789" className="hidden lg:inline-flex items-center gap-2 hover:text-primary">
              <Phone size={13} /> +33 1 23 45 67 89
            </a>
          </nav>
          <Link to="/" className="text-center">
            <div className="font-serif text-2xl md:text-3xl tracking-wide text-primary">Maison</div>
            <div className="text-[9px] tracking-[0.4em] uppercase opacity-60 -mt-0.5">Restaurant · Est. 1998</div>
          </Link>
          <div className="flex items-center justify-end gap-3 md:gap-5">
            <Link to="/login" className="hidden md:inline text-[11px] uppercase tracking-[0.2em] text-foreground/70 hover:text-primary">
              Sign in
            </Link>
            <Link to="/reserve" className="rounded-full bg-primary text-primary-foreground px-4 md:px-6 py-2.5 text-[11px] uppercase tracking-[0.2em] hover:bg-primary/90">
              Book a Table
            </Link>
          </div>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="bg-primary text-primary-foreground mt-24">
        <div className="max-w-[1500px] mx-auto px-6 md:px-12 py-14 grid md:grid-cols-3 gap-10">
          <div>
            <div className="font-serif text-3xl">Maison</div>
            <p className="mt-4 text-sm opacity-80 max-w-xs leading-relaxed">
              A wood-fired French kitchen in the heart of downtown.
            </p>
          </div>
          <div>
            <div className="text-[10px] tracking-[0.3em] uppercase opacity-70 mb-3">Visit</div>
            <ul className="space-y-2 text-sm">
              <li className="flex gap-2"><MapPin size={14} className="mt-0.5 opacity-80" /> 12 rue de l'Atelier, 75003 Paris</li>
              <li className="flex gap-2"><Phone size={14} className="mt-0.5 opacity-80" /> +33 1 23 45 67 89</li>
              <li className="flex gap-2"><Clock size={14} className="mt-0.5 opacity-80" /> Open tonight · 18:00 — 23:30</li>
            </ul>
          </div>
          <div>
            <div className="text-[10px] tracking-[0.3em] uppercase opacity-70 mb-3">House</div>
            <ul className="space-y-2 text-sm">
              <li><Link to="/carte" className="hover:underline">Menu</Link></li>
              <li><Link to="/reserve" className="hover:underline">Reserve</Link></li>
              <li><Link to="/order" className="hover:underline">Order Pickup</Link></li>
              <li><Link to="/events" className="hover:underline">Private Events</Link></li>
            </ul>
            <div className="flex items-center gap-4 mt-6 opacity-80">
              <a href="#" aria-label="Instagram"><Instagram size={16} /></a>
              <a href="#" aria-label="Facebook"><Facebook size={16} /></a>
            </div>
          </div>
        </div>
        <div className="border-t border-cream/10">
          <div className="max-w-[1500px] mx-auto px-6 md:px-12 py-5 text-[11px] uppercase tracking-[0.22em] opacity-70">
            © 2026 Maison Restaurant
          </div>
        </div>
      </footer>
    </div>
  );
}