import { Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  ClipboardList,
  UtensilsCrossed,
  Package,
  Users,
  ChefHat,
  Search,
  User,
  Bell,
  LogOut,
  Menu as MenuIcon,
} from "lucide-react";
import { useEffect, useState } from "react";
import { ROLE_LABEL, roleCanAccess, useAuth, type Role } from "@/lib/mock-auth";

const NAV: { key: string; label: string; to: string; icon: typeof LayoutDashboard }[] = [
  { key: "dashboard", label: "Dashboard", to: "/dashboard", icon: LayoutDashboard },
  { key: "orders", label: "Orders", to: "/orders", icon: ClipboardList },
  { key: "menu", label: "Menu", to: "/menu", icon: UtensilsCrossed },
  { key: "inventory", label: "Inventory", to: "/inventory", icon: Package },
  { key: "employees", label: "Employees", to: "/employees", icon: Users },
  { key: "recipes", label: "Recipes", to: "/recipes", icon: ChefHat },
];

export function AppShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const [open, setOpen] = useState(true);

  useEffect(() => {
    if (!user) {
      const stored = typeof localStorage !== "undefined" && localStorage.getItem("maison.user");
      if (!stored) navigate({ to: "/login" });
    }
  }, [user, navigate]);

  if (!user) return null;

  const role: Role = user.role;
  const items = NAV.filter((n) => roleCanAccess(role, n.key));

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <div className="bg-primary text-primary-foreground text-[11px] tracking-[0.24em] uppercase text-center py-2 font-medium">
        Restaurant Management System &nbsp;|&nbsp; Academic Year 2025 — 2026
      </div>

      <header className="bg-primary text-primary-foreground border-b border-primary-foreground/10">
        <div className="grid grid-cols-3 items-center px-6 py-4">
          <nav className="flex items-center gap-6 text-[12px] uppercase tracking-[0.18em]">
            <button
              onClick={() => setOpen((v) => !v)}
              className="lg:hidden p-1 -ml-1"
              aria-label="Toggle menu"
            >
              <MenuIcon size={18} />
            </button>
            <Link to="/dashboard" className="opacity-80 hover:opacity-100 hidden md:inline">House</Link>
            <Link to="/" className="opacity-80 hover:opacity-100 hidden md:inline">Homepage</Link>
            <Link to="/menu" className="opacity-80 hover:opacity-100 hidden md:inline">Menu</Link>
            <Link to="/orders" className="opacity-80 hover:opacity-100 hidden md:inline">Orders</Link>
          </nav>

          <Link to="/dashboard" className="text-center">
            <div className="font-serif text-2xl tracking-wide">Maison</div>
            <div className="text-[9px] tracking-[0.4em] uppercase opacity-70 -mt-0.5">
              Restaurant
            </div>
          </Link>

          <div className="flex items-center justify-end gap-5">
            <button className="opacity-80 hover:opacity-100" aria-label="Search">
              <Search size={17} />
            </button>
            <button className="opacity-80 hover:opacity-100 relative" aria-label="Notifications">
              <Bell size={17} />
              <span className="absolute -top-1 -right-1 w-1.5 h-1.5 rounded-full bg-gold" />
            </button>
            <div className="hidden md:flex items-center gap-2 pl-5 border-l border-primary-foreground/15">
              <User size={17} className="opacity-80" />
              <div className="text-[11px] leading-tight">
                <div className="opacity-90">{user.name}</div>
                <div className="opacity-60 tracking-wider uppercase text-[9px]">
                  {ROLE_LABEL[role]}
                </div>
              </div>
              <button
                onClick={() => {
                  logout();
                  navigate({ to: "/login" });
                }}
                className="ml-2 opacity-70 hover:opacity-100"
                aria-label="Sign out"
              >
                <LogOut size={15} />
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="flex flex-1 min-h-0">
        <aside
          className={`${
            open ? "w-60" : "w-0 lg:w-16"
          } transition-all duration-300 overflow-hidden bg-sidebar border-r hairline shrink-0`}
        >
          <div className="py-8">
            <div className={`editorial-label px-6 mb-4 ${!open && "lg:hidden"}`}>Navigate</div>
            <ul>
              {items.map((item) => {
                const active =
                  path === item.to || path.startsWith(item.to + "/");
                return (
                  <li key={item.key}>
                    <Link
                      to={item.to}
                      className={`flex items-center gap-3 px-6 py-3 text-sm border-l-2 transition-colors ${
                        active
                          ? "border-l-gold text-primary bg-secondary/50"
                          : "border-l-transparent text-foreground/70 hover:text-primary hover:bg-secondary/30"
                      }`}
                    >
                      <item.icon size={16} className="shrink-0" />
                      <span className={`${!open && "lg:hidden"}`}>{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </aside>

        <main className="flex-1 min-w-0 overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
}