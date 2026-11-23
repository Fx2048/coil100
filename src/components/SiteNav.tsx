import { Link } from "@tanstack/react-router";

const LINKS = [
  { to: "/", label: "Resumen" },
  { to: "/metricas", label: "Métricas" },
  { to: "/paralelizacion", label: "Paralelización" },
  { to: "/confusion", label: "Confusión" },
  { to: "/galeria", label: "Galería" },
  { to: "/clasificador", label: "Clasificador en vivo" },
] as const;

export function SiteNav() {
  return (
    <header className="sticky top-0 z-20 border-b border-foreground/10 bg-foreground text-background">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
        <Link to="/" className="flex shrink-0 items-center gap-3 font-mono text-sm font-bold">
          <span className="grid h-9 w-10 place-items-center border border-background/35 text-xs">C/100</span>
          <span>COIL-100<span className="text-primary"> LAB</span></span>
          <span className="hidden border-l border-background/25 pl-3 text-[10px] font-normal uppercase text-background/55 sm:inline">Vision benchmark · 2026</span>
        </Link>
        <nav aria-label="Navegación principal" className="flex max-w-full gap-1 overflow-x-auto pb-0.5 text-sm">
          {LINKS.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              activeOptions={{ exact: true }}
              className="shrink-0 rounded-sm px-3 py-2 text-background/65 transition-colors hover:bg-background/10 hover:text-background"
              activeProps={{ className: "bg-primary !text-primary-foreground" }}
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}

export function PageHeader({ kicker, title, children }: { kicker: string; title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-8 border-b border-border pb-7">
      <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-primary"><span className="h-px w-6 bg-primary" />{kicker}</p>
      <h1 className="mt-3 max-w-4xl text-4xl font-bold leading-tight md:text-5xl">{title}</h1>
      {children && <div className="mt-3 max-w-3xl text-base leading-relaxed text-muted-foreground md:text-lg">{children}</div>}
    </div>
  );
}
