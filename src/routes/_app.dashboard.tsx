import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight, TrendingUp, TrendingDown, Loader2 } from "lucide-react";
import { EditorialTitle, Em } from "@/components/editorial-title";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export const Route = createFileRoute("/_app/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — Maison" }] }),
  component: Dashboard,
});

const STATUS_TONE: Record<string, string> = {
  Pending: "bg-amber-100 text-amber-800",
  "In Progress": "bg-blue-100 text-blue-800",
  Delivered: "bg-emerald-100 text-emerald-800",
  Cancelled: "bg-red-100 text-red-700",
};

const KPI_LABELS = ["Monthly Revenue", "Total Orders", "Best Sellers", "Supply Expenses"];

const RECENT_FALLBACK = [
  { id: "#10248", table: "Table 12", items: 4, total: "€86.50", status: "Delivered", server: "L. Moreau" },
];

const TOP_FALLBACK = [
  { name: "Filet de bœuf, sauce bordelaise", sold: 184, pct: 92 },
];

function Dashboard() {
  const { data: kpis } = useQuery({ queryKey: ["dashboard-kpis"], queryFn: api.dashboard.kpis, placeholderData: { monthlyRevenue: "€48,260", totalOrders: 1284, bestSellers: "32 dishes", supplyExpenses: "€12,840" } });
  const { data: recent } = useQuery({ queryKey: ["dashboard-recent"], queryFn: api.dashboard.recentOrders, placeholderData: RECENT_FALLBACK });
  const { data: top } = useQuery({ queryKey: ["dashboard-top"], queryFn: api.dashboard.topProducts, placeholderData: TOP_FALLBACK });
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
        {kpis && KPI_LABELS.map((label, idx) => {
          const vals = [kpis.monthlyRevenue, String(kpis.totalOrders), kpis.bestSellers, kpis.supplyExpenses];
          return (
          <div key={label} className="bg-card p-8 relative">
            <div className="editorial-label mb-6">{label}</div>
            <div className="font-serif text-4xl text-foreground">{vals[idx]}</div>
            <div className="mt-6 flex items-center gap-1.5 text-xs text-muted-foreground">
              {idx < 3 ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
              <span>{["+12.4%", "+8.1%", "+3", "-2.6%"][idx]}</span>
              <span>vs last month</span>
            </div>
            <div className="absolute left-8 right-8 bottom-0 h-px bg-gold" />
          </div>
          );
        })}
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
              {(recent||RECENT_FALLBACK).map((r, i) => (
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
            {(top||TOP_FALLBACK).map((t, i) => (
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