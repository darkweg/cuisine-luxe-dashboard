import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Role = "admin" | "director" | "chef" | "server" | "stock";

export interface User {
  name: string;
  email: string;
  role: Role;
}

export const ROLE_LABEL: Record<Role, string> = {
  admin: "Administrator",
  director: "Director",
  chef: "Head Chef",
  server: "Server",
  stock: "Stock Manager",
};

interface AuthCtx {
  user: User | null;
  login: (u: User) => void;
  logout: () => void;
}

const Ctx = createContext<AuthCtx | null>(null);
const KEY = "maison.user";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setUser(JSON.parse(raw));
    } catch {}
  }, []);

  const login = (u: User) => {
    localStorage.setItem(KEY, JSON.stringify(u));
    setUser(u);
  };
  const logout = () => {
    localStorage.removeItem(KEY);
    setUser(null);
  };

  return <Ctx.Provider value={{ user, login, logout }}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useAuth must be inside AuthProvider");
  return c;
}

export function roleCanAccess(role: Role, key: string): boolean {
  const map: Record<Role, string[]> = {
    admin: ["dashboard", "orders", "menu", "inventory", "employees", "recipes"],
    director: ["dashboard", "orders", "employees", "menu"],
    chef: ["recipes", "orders", "menu"],
    server: ["orders"],
    stock: ["inventory"],
  };
  return map[role].includes(key);
}