import { createFileRoute } from "@tanstack/react-router";
import { AlertTriangle } from "lucide-react";
import { EditorialTitle, Em } from "@/components/editorial-title";

export const Route = createFileRoute("/_app/inventory")({
  head: () => ({ meta: [{ title: "Inventory — Maison" }] }),
  component: InventoryPage,
});

interface Item {
  name: string;
  stock: number;
  threshold: number;
  unit: string;
  updated: string;
}

const ITEMS: Item[] = [
  { name: "Bœuf (filet)", stock: 18, threshold: 10, unit: "kg", updated: "Today, 14:20" },
  { name: "Truffes noires", stock: 0.2, threshold: 0.5, unit: "kg", updated: "Today, 11:00" },
  { name: "Beurre fermier", stock: 6, threshold: 5, unit: "kg", updated: "Yesterday" },
  { name: "Farine T55", stock: 28, threshold: 15, unit: "kg", updated: "2 days ago" },
  { name: "Pommes (Royal Gala)", stock: 4, threshold: 8, unit: "kg", updated: "Today, 09:10" },
  { name: "Vin rouge — Bordeaux", stock: 42, threshold: 20, unit: "btl", updated: "Today, 08:00" },
  { name: "Sole entière", stock: 3, threshold: 6, unit: "kg", updated: "Today, 07:45" },
  { name: "Crème fraîche", stock: 9, threshold: 4, unit: "L", updated: "Today, 10:30" },
];

function InventoryPage() {
  const critical = ITEMS.filter((i) => i.stock < i.threshold);

  return (
    <div className="px-6 md:px-12 py-12 max-w-[1500px] mx-auto">
      <EditorialTitle label="Cellar · the pantry">
        Inventory <Em>Ledger</Em>
      </EditorialTitle>

      {critical.length > 0 && (
        <div className="flex items-center gap-3 px-5 py-4 mb-8 rounded-md bg-red-50 border border-red-200 text-red-800">
          <AlertTriangle size={16} />
          <span className="text-sm">
            <strong>{critical.length} ingredient{critical.length > 1 ? "s" : ""}</strong> below critical threshold — restock advised.
          </span>
        </div>
      )}

      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-muted-foreground">
            {["Ingredient", "Stock level", "Unit", "Threshold", "Last updated", "Status"].map((h) => (
              <th key={h} className="editorial-label !text-[10px] font-medium py-3">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ITEMS.map((it, i) => {
            const isCritical = it.stock < it.threshold;
            const pct = Math.min(100, Math.round((it.stock / (it.threshold * 2)) * 100));
            return (
              <tr
                key={it.name}
                className={`border-t hairline ${isCritical ? "bg-red-50/60" : i % 2 ? "bg-secondary/20" : ""}`}
              >
                <td className="py-4 font-medium">{it.name}</td>
                <td className="py-4 w-[28%]">
                  <div className="flex items-center gap-3">
                    <div className="flex-1 h-1.5 bg-secondary rounded-full overflow-hidden">
                      <div
                        className={`h-full ${isCritical ? "bg-red-500" : "bg-primary"}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-xs text-muted-foreground w-10 text-right">{it.stock}</span>
                  </div>
                </td>
                <td className="py-4 text-muted-foreground">{it.unit}</td>
                <td className="py-4 text-muted-foreground">{it.threshold}</td>
                <td className="py-4 text-muted-foreground">{it.updated}</td>
                <td className="py-4">
                  <span
                    className={`inline-flex px-3 py-1 rounded-full text-[11px] font-medium ${
                      isCritical ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-800"
                    }`}
                  >
                    {isCritical ? "Critical" : "In stock"}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}