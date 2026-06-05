const BASE = "/api";

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`);
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

async function del(path: string): Promise<void> {
  const res = await fetch(`${BASE}${path}`, { method: "DELETE" });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
}

export const api = {
  dashboard: {
    kpis: () => get<{ monthlyRevenue: string; totalOrders: number; bestSellers: string; supplyExpenses: string }>("/dashboard/kpis"),
    recentOrders: () => get<{ id: string; table: string; items: number; total: string; status: string; server: string }[]>("/dashboard/recent-orders"),
    topProducts: () => get<{ name: string; sold: number; pct: number }[]>("/dashboard/top-products"),
  },
  produits: {
    list: () => get<{ id: number; name: string; category: string; price: number; img: string }[]>("/produits"),
    create: (data: { name: string; category: string }) => post<{ id: number }>("/produits", data),
    remove: (id: number) => del(`/produits/${id}`),
  },
  commandes: {
    list: () => get<any[]>("/commandes"),
    get: (id: number) => get<any>(`/commandes/${id}`),
  },
  stock: {
    list: () => get<{ name: string; stock: number; threshold: number; unit: string; updated: string }[]>("/stock"),
  },
  employes: {
    list: () => get<{ id: number; name: string; role: string; department: string; salary: string }[]>("/employes"),
  },
  recettes: {
    list: () => get<{ name: string; category: string; time: string; chef: string; ingredients: { name: string; qty: string }[]; steps: string[] }[]>("/recettes"),
  },
  auth: {
    login: (data: { email: string; password: string }) => post<{ user: { name: string; email: string; role: string } }>("/auth/login", data),
  },
  fournisseurs: {
    list: () => get<any[]>("/fournisseurs"),
  },
  factures: {
    list: () => get<any[]>("/factures"),
  },
};
