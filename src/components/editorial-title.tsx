import type { ReactNode } from "react";

export function EditorialTitle({
  label,
  children,
}: {
  label?: string;
  children: ReactNode;
}) {
  return (
    <div className="mb-8">
      {label && <div className="editorial-label mb-3">{label}</div>}
      <h2 className="font-serif text-4xl md:text-5xl text-foreground leading-tight">
        {children}
      </h2>
    </div>
  );
}

export function Em({ children }: { children: ReactNode }) {
  return <em className="italic font-normal text-primary">{children}</em>;
}