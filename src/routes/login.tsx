import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ROLE_LABEL, useAuth, type Role } from "@/lib/mock-auth";
import { api } from "@/lib/api";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Sign in — Maison" }] }),
  component: LoginPage,
});

function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("699887766");
  const [password, setPassword] = useState("699887766");
  const [role, setRole] = useState<Role>("admin");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const res = await api.auth.login({ email, password });
      login({ name: res.user.name, email: res.user.email, role: res.user.role as Role });
      navigate({ to: "/dashboard", replace: true });
    } catch (err) {
      console.error("Login error:", err);
      setError("Invalid credentials. Use employee phone number.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-background">
      <div className="relative hidden lg:block">
        <img
          src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1600&q=80"
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-primary/60" />
        <div className="relative h-full flex flex-col justify-between p-14 text-primary-foreground">
          <div className="flex items-center gap-3">
            <div className="font-serif text-2xl tracking-wide">Maison</div>
            <div className="text-[10px] tracking-[0.35em] uppercase opacity-70">Est. 2026</div>
          </div>
          <div>
            <div className="text-[11px] tracking-[0.3em] uppercase opacity-70 mb-6">The House Edit</div>
            <h1 className="font-serif text-5xl xl:text-6xl leading-[1.05] max-w-md">
              Where excellence <em className="italic font-normal text-gold">meets</em> taste.
            </h1>
            <p className="mt-6 max-w-sm text-sm opacity-80 leading-relaxed">
              A management studio for the modern dining house — orders, menus,
              inventory and people, composed with quiet rigor.
            </p>
          </div>
          <div className="text-[10px] tracking-[0.3em] uppercase opacity-60">
            Volume XI · Académie 2025—2026
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center p-8 md:p-16">
        <form onSubmit={submit} method="post" action="/login" className="w-full max-w-sm" noValidate>
          <div className="editorial-label mb-4">Member access</div>
          <h2 className="font-serif text-4xl mb-2">
            Sign <em className="italic font-normal text-primary">in</em>
          </h2>
          <p className="text-sm text-muted-foreground mb-10">Use your house credentials to continue.</p>

          <Field label="Email / Phone">
            <input
              type="text"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-transparent border-0 border-b hairline focus:border-gold focus:outline-none py-2 text-sm"
              required
            />
          </Field>
          <Field label="Password">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-transparent border-0 border-b hairline focus:border-gold focus:outline-none py-2 text-sm"
              required
            />
          </Field>

          {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

          <Field label="Sign in as">
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as Role)}
              className="w-full bg-transparent border-0 border-b hairline focus:border-gold focus:outline-none py-2 text-sm"
            >
              {(Object.keys(ROLE_LABEL) as Role[]).map((r) => (
                <option key={r} value={r}>{ROLE_LABEL[r]}</option>
              ))}
            </select>
          </Field>

          <div className="mt-4 mb-10">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary text-secondary-foreground text-[11px] uppercase tracking-[0.18em]">
              <span className="w-1.5 h-1.5 rounded-full bg-gold" />
              {ROLE_LABEL[role]}
            </span>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-full bg-primary text-primary-foreground py-3.5 text-sm uppercase tracking-[0.22em] hover:bg-primary/90 transition-colors disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? "Signing in..." : "Sign in"}
          </button>

          <div className="mt-8 text-xs text-muted-foreground text-center">
            Forgot your password?{" "}
            <a className="text-primary underline-offset-4 hover:underline" href="#">Recover access</a>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block mb-6">
      <div className="editorial-label mb-2">{label}</div>
      {children}
    </label>
  );
}

