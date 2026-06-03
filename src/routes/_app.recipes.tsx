import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Clock, ChefHat } from "lucide-react";
import { EditorialTitle, Em } from "@/components/editorial-title";

export const Route = createFileRoute("/_app/recipes")({
  head: () => ({ meta: [{ title: "Recipes — Maison" }] }),
  component: RecipesPage,
});

interface Recipe {
  name: string;
  category: string;
  time: string;
  chef: string;
  ingredients: { name: string; qty: string }[];
  steps: string[];
}

const RECIPES: Recipe[] = [
  {
    name: "Filet de bœuf, sauce bordelaise",
    category: "Plats",
    time: "45 min",
    chef: "Lucien Moreau",
    ingredients: [
      { name: "Filet de bœuf", qty: "180 g" },
      { name: "Échalotes", qty: "2 pièces" },
      { name: "Vin rouge Bordeaux", qty: "200 ml" },
      { name: "Beurre fermier", qty: "40 g" },
      { name: "Fond de veau", qty: "100 ml" },
    ],
    steps: [
      "Saisir le filet à feu vif 2 min de chaque côté.",
      "Réserver. Suer les échalotes au beurre.",
      "Déglacer au vin rouge, réduire de moitié.",
      "Ajouter le fond, monter au beurre.",
      "Napper et servir aussitôt.",
    ],
  },
  {
    name: "Risotto aux truffes noires",
    category: "Plats",
    time: "35 min",
    chef: "Amélie Dubois",
    ingredients: [
      { name: "Riz Carnaroli", qty: "200 g" },
      { name: "Bouillon de volaille", qty: "1 L" },
      { name: "Parmesan", qty: "60 g" },
      { name: "Truffe noire", qty: "20 g" },
    ],
    steps: ["Nacrer le riz.", "Mouiller au bouillon louche par louche.", "Lier au parmesan, râper la truffe."],
  },
  {
    name: "Tarte fine aux pommes",
    category: "Desserts",
    time: "1 h",
    chef: "Inès Garnier",
    ingredients: [
      { name: "Pâte feuilletée", qty: "1 disque" },
      { name: "Pommes Royal Gala", qty: "3 pièces" },
      { name: "Beurre", qty: "30 g" },
      { name: "Sucre", qty: "40 g" },
    ],
    steps: ["Disposer les pommes finement.", "Cuire 25 min à 200°C.", "Caraméliser au sortir du four."],
  },
];

function RecipesPage() {
  const [active, setActive] = useState(RECIPES[0]);

  return (
    <div className="px-6 md:px-12 py-12 max-w-[1500px] mx-auto">
      <EditorialTitle label="Kitchen · recipe book">
        The <Em>Recipes</Em>
      </EditorialTitle>

      <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-10">
        <aside>
          <div className="editorial-label mb-4">Collection</div>
          <ul className="space-y-1">
            {RECIPES.map((r) => (
              <li key={r.name}>
                <button
                  onClick={() => setActive(r)}
                  className={`w-full text-left px-4 py-3 border-l-2 transition-colors ${
                    active.name === r.name
                      ? "border-l-gold bg-secondary/60 text-primary"
                      : "border-l-transparent text-foreground/70 hover:text-primary hover:bg-secondary/30"
                  }`}
                >
                  <div className="font-serif text-base leading-tight">{r.name}</div>
                  <div className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground mt-1">
                    {r.category} · {r.time}
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </aside>

        <article className="bg-card border hairline rounded-lg p-10">
          <div className="editorial-label mb-3">{active.category}</div>
          <h3 className="font-serif text-4xl mb-6">{active.name}</h3>

          <div className="flex items-center gap-6 text-sm text-muted-foreground mb-10 pb-6 border-b hairline">
            <span className="inline-flex items-center gap-2"><Clock size={14} /> {active.time}</span>
            <span className="inline-flex items-center gap-2"><ChefHat size={14} /> {active.chef}</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] gap-10">
            <div>
              <div className="editorial-label mb-4">Ingredients</div>
              <ul className="space-y-3 text-sm">
                {active.ingredients.map((it) => (
                  <li key={it.name} className="flex justify-between border-b hairline pb-2">
                    <span>{it.name}</span>
                    <span className="text-muted-foreground font-serif">{it.qty}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <div className="editorial-label mb-4">Method</div>
              <ol className="space-y-4 text-sm leading-relaxed">
                {active.steps.map((s, i) => (
                  <li key={i} className="flex gap-4">
                    <span className="font-serif text-primary text-lg shrink-0 leading-none mt-0.5">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span>{s}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}