import { createFileRoute } from "@tanstack/react-router";
import { EditorialTitle, Em } from "@/components/editorial-title";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export const Route = createFileRoute("/_app/employees")({
  head: () => ({ meta: [{ title: "Employees — Maison" }] }),
  component: EmployeesPage,
});

interface Employee { name: string; role: string; department: string; salary: string; }

function initials(name: string) {
  return name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
}

function EmployeesPage() {
  const { data: staff = [] } = useQuery({ queryKey: ["employes"], queryFn: api.employes.list });
  return (
    <div className="px-6 md:px-12 py-12 max-w-[1500px] mx-auto">
      <EditorialTitle label="The House · people">
        Our <Em>Team</Em>
      </EditorialTitle>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {staff.map((e: Employee) => (
          <div
            key={e.name}
            className="bg-card border hairline rounded-lg p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
          >
            <div className="w-14 h-14 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-serif text-lg mb-5">
              {initials(e.name)}
            </div>
            <h3 className="font-serif text-xl mb-1">{e.name}</h3>
            <span className="inline-block text-[10px] uppercase tracking-[0.2em] px-2.5 py-1 rounded-full bg-secondary text-secondary-foreground mb-4">
              {e.role}
            </span>
            <div className="text-xs text-muted-foreground mb-1">{e.department}</div>
            <div className="font-serif text-lg">
              {e.salary}<span className="text-xs text-muted-foreground"> /mo</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}