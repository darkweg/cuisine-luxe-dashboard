import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Clock, ChefHat, Loader2 } from "lucide-react";
import { EditorialTitle, Em } from "@/components/editorial-title";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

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

const FALLBACK: Recipe[] = [{
  name: "Poulet DG", category: "Plat", time: "2 heures", chef: "Chef",
  ingredients: [{ name: "Poulet", qty: "0.5 Kg" }, { name: "Plantain", qty: "0.25 Regime" }],
  steps: ["Prepare ingredients.", "Cook according to recipe.", "Plate and serve."],
}];

function RecipesPage() {
  const { data: recipes = FALLBACK } = useQuery({ queryKey: ["recettes"], queryFn: api.recettes.list, placeholderData: FALLBACK });
  const [active, setActive] = useState<Recipe>(recipes[0]);

  return (
    <div className="px-6 md:px-12 py-12 max-w-[1500px] mx-auto">
      <EditorialTitle label="Kitchen · recipe book">
        The <Em>Recipes</Em>
      </EditorialTitle>

      <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-10">
        <aside>
          <div className="editorial-label mb-4">Collection</div>
          <ul className="space-y-1">
            {recipes.map((r) => (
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