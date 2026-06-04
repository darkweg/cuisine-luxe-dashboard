import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight, TrendingUp, TrendingDown } from "lucide-react";
import { EditorialTitle, Em } from "@/components/editorial-title";

export const Route = createFileRoute("/_app/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — Maison" }] }),
  component: Dashboard,
});

const KPIS = [
  { label: "Monthly Revenue", value: "€48,260", delta: "+12.4%", up: true },
  { label: "Total Orders", value: "1,284", delta: "+8.1%", up: true },
  { label: "Best Sellers", value: "32 dishes", delta: "+3", up: true },
  { label: "Supply Expenses", value: "€12,840", delta: "-2.6%", up: false },
];

const RECENT = [
  { id: "#10248", table: "Table 12", items: 4, total: "€86.50", status: "Delivered", server: "L. Moreau" },
  { id: "#10247", table: "Delivery", items: 2, total: "€34.00", status: "In Progress", server: "A. Dubois" },
  { id: "#10246", table: "Table 04", items: 6, total: "€142.80", status: "Pending", server: "M. Laurent" },
  { id: "#10245", table: "Table 09", items: 3, total: "€58.20", status: "Delivered", server: "L. Moreau" },
  { id: "#10244", table: "Delivery", items: 1, total: "€22.00", status: "Cancelled", server: "A. Dubois" },
  { id: "#10243", table: "Table 02", items: 5, total: "€118.00", status: "Delivered", server: "M. Laurent" },
];

const TOP = [
  { name: "Filet de bœuf, sauce bordelaise", sold: 184, pct: 92 },
  { name: "Risotto aux truffes noires", sold: 156, pct: 78 },
  { name: "Tarte fine aux pommes", sold: 142, pct: 70 },
  { name: "Soupe à l'oignon gratinée", sold: 118, pct: 58 },
  { name: "Sole meunière", sold: 96, pct: 48 },
];

const STATUS_TONE: Record<string, string> = {
  Pending: "bg-amber-100 text-amber-800",
  "In Progress": "bg-blue-100 text-blue-800",
  Delivered: "bg-emerald-100 text-emerald-800",
  Cancelled: "bg-red-100 text-red-700",
};

function Dashboard() {
  return (
    <div className="px-6 md:px-12 py-12 max-w-[1500px] mx-auto">
      <div className="mb-12 flex items-end justify-between gap-6 flex-wrap">
        <div>
          <div className="editorial-label mb-3">Curated edit · House overview</div>
          <h1 className="font-serif text-5xl md:text-6xl text-foreground leading-[1.05]">
            Monthly <em className="italic font-normal text-primary">Performance</em>
          </h1>
        </div>
        <div className="text-sm text-muted-foreground">November 2026 — issue n°11</div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-px bg-border/60 border hairline mb-16">
        {KPIS.map((k) => (
          <div key={k.label} className="bg-card p-8 relative">
            <div className="editorial-label mb-6">{k.label}</div>
            <div className="font-serif text-4xl text-foreground">{k.value}</div>
            <div className="mt-6 flex items-center gap-1.5 text-xs text-muted-foreground">
              {k.up ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
              <span>{k.delta}</span>
              <span>vs last month</span>
            </div>
            <div className="absolute left-8 right-8 bottom-0 h-px bg-gold" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <section className="lg:col-span-2">
          <EditorialTitle label="The Log">
            Recent <Em>Orders</Em>
          </EditorialTitle>

          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-muted-foreground">
                <th className="editorial-label !text-[10px] font-medium py-3">Order</th>
                <th className="editorial-label !text-[10px] font-medium py-3">Where</th>
                <th className="editorial-label !text-[10px] font-medium py-3">Items</th>
                <th className="editorial-label !text-[10px] font-medium py-3">Total</th>
                <th className="editorial-label !text-[10px] font-medium py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {RECENT.map((r, i) => (
                <tr key={r.id} className={`border-t hairline ${i % 2 ? "bg-secondary/30" : ""}`}>
                  <td className="py-4 font-medium">{r.id}</td>
                  <td className="py-4 text-muted-foreground">{r.table}</td>
                  <td className="py-4 text-muted-foreground">{r.items}</td>
                  <td className="py-4 font-serif">{r.total}</td>
                  <td className="py-4">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-[11px] font-medium ${STATUS_TONE[r.status]}`}>
                      {r.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section>
          <EditorialTitle label="House Favourites">
            Top <Em>Products</Em>
          </EditorialTitle>
          <ul className="space-y-6">
            {TOP.map((t, i) => (
              <li key={t.name}>
                <div className="flex items-baseline justify-between gap-4 mb-2">
                  <div className="flex items-baseline gap-3 min-w-0">
                    <span className="font-serif text-muted-foreground text-sm">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="text-sm truncate">{t.name}</span>
                  </div>
                  <span className="text-xs text-muted-foreground shrink-0">{t.sold} sold</span>
                </div>
                <div className="h-px bg-secondary relative">
                  <div className="absolute inset-y-0 left-0 bg-primary" style={{ width: `${t.pct}%` }} />
                </div>
              </li>
            ))}
          </ul>

          <a href="#" className="mt-10 inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-primary hover:gap-3 transition-all">
            View full report <ArrowUpRight size={14} />
          </a>
        </section>
      </div>
    </div>
  );
}