import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, X, Printer, Loader2 } from "lucide-react";
import { EditorialTitle, Em } from "@/components/editorial-title";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export const Route = createFileRoute("/_app/orders")({
  head: () => ({ meta: [{ title: "Orders — Maison" }] }),
  component: OrdersPage,
});

type Status = "Pending" | "In Progress" | "Delivered" | "Cancelled";
interface Order {
  id: string;
  type: "On-site" | "Delivery";
  items: { name: string; qty: number; price: number }[];
  amount: number;
  status: Status;
  server: string;
  time: string;
}

const STATUS_TONE: Record<Status, string> = {
  Pending: "bg-amber-100 text-amber-800",
  "In Progress": "bg-blue-100 text-blue-800",
  Delivered: "bg-emerald-100 text-emerald-800",
  Cancelled: "bg-red-100 text-red-700",
};

function OrdersPage() {
  const [filter, setFilter] = useState<"All" | "On-site" | "Delivery">("All");
  const [active, setActive] = useState<Order | null>(null);
  const { data: orders = [] } = useQuery({ queryKey: ["orders"], queryFn: api.commandes.list });

  const filtered = orders.filter((o: any) => filter === "All" || o.type === filter);

  return (
    <div className="px-6 md:px-12 py-12 max-w-[1500px] mx-auto">
      <div className="flex items-end justify-between gap-6 flex-wrap mb-10">
        <EditorialTitle label="Service · live">
          The <Em>Orders</Em> Book
        </EditorialTitle>
        <button className="inline-flex items-center gap-2 rounded-full bg-primary text-primary-foreground px-5 py-2.5 text-xs uppercase tracking-[0.2em] hover:bg-primary/90">
          <Plus size={14} /> New Order
        </button>
      </div>

      <div className="flex items-center gap-1 mb-8">
        {(["All", "On-site", "Delivery"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-5 py-2 text-xs uppercase tracking-[0.18em] rounded-full transition-colors ${
              filter === f ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-primary"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-muted-foreground">
            {["Order", "Type", "Items", "Amount", "Status", "Server", "Time"].map((h) => (
              <th key={h} className="editorial-label !text-[10px] font-medium py-3">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {filtered.map((o, i) => (
            <tr
              key={o.id}
              onClick={() => setActive(o)}
              className={`border-t hairline cursor-pointer hover:bg-secondary/40 ${i % 2 ? "bg-secondary/20" : ""}`}
            >
              <td className="py-4 font-medium">{o.id}</td>
              <td className="py-4 text-muted-foreground">{o.type}</td>
              <td className="py-4 text-muted-foreground">{o.items.reduce((s, it) => s + it.qty, 0)}</td>
              <td className="py-4 font-serif">€{o.amount.toFixed(2)}</td>
              <td className="py-4">
                <span className={`inline-flex px-3 py-1 rounded-full text-[11px] font-medium ${STATUS_TONE[o.status]}`}>
                  {o.status}
                </span>
              </td>
              <td className="py-4 text-muted-foreground">{o.server}</td>
              <td className="py-4 text-muted-foreground">{o.time}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {active && (
        <>
          <div className="fixed inset-0 bg-foreground/30 backdrop-blur-sm z-40" onClick={() => setActive(null)} />
          <aside className="fixed top-0 right-0 h-full w-full max-w-md bg-card z-50 shadow-2xl overflow-y-auto">
            <div className="p-8">
              <div className="flex items-start justify-between mb-8">
                <div>
                  <div className="editorial-label mb-2">Order detail</div>
                  <h3 className="font-serif text-3xl">{active.id}</h3>
                </div>
                <button onClick={() => setActive(null)} className="opacity-60 hover:opacity-100">
                  <X size={20} />
                </button>
              </div>

              <dl className="grid grid-cols-2 gap-4 text-sm mb-8">
                <div><dt className="editorial-label mb-1">Type</dt><dd>{active.type}</dd></div>
                <div><dt className="editorial-label mb-1">Server</dt><dd>{active.server}</dd></div>
                <div><dt className="editorial-label mb-1">Time</dt><dd>{active.time}</dd></div>
                <div>
                  <dt className="editorial-label mb-1">Status</dt>
                  <dd>
                    <span className={`inline-flex px-3 py-1 rounded-full text-[11px] font-medium ${STATUS_TONE[active.status]}`}>
                      {active.status}
                    </span>
                  </dd>
                </div>
              </dl>

              <div className="editorial-label mb-3">Items</div>
              <ul className="border-t hairline mb-8">
                {active.items.map((it, i) => (
                  <li key={i} className="flex justify-between py-3 border-b hairline text-sm">
                    <span>
                      <span className="text-muted-foreground mr-3">×{it.qty}</span>
                      {it.name}
                    </span>
                    <span className="font-serif">€{(it.qty * it.price).toFixed(2)}</span>
                  </li>
                ))}
              </ul>

              <div className="flex justify-between text-lg mb-10">
                <span className="font-serif">Total</span>
                <span className="font-serif">€{active.amount.toFixed(2)}</span>
              </div>

              <button className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-primary text-primary-foreground py-3.5 text-xs uppercase tracking-[0.22em] hover:bg-primary/90">
                <Printer size={14} /> Generate Invoice
              </button>
            </div>
          </aside>
        </>
      )}
    </div>
  );
}