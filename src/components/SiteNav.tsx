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
    <header className="sticky top-0 z-20 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
        <Link to="/" className="font-mono text-sm font-bold tracking-tight">
          COIL-100<span className="text-primary">/lab</span>
        </Link>
        <nav className="flex flex-wrap gap-1 text-sm">
          {LINKS.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              activeOptions={{ exact: true }}
              className="rounded px-2.5 py-1 text-muted-foreground transition-colors hover:text-foreground"
              activeProps={{ className: "bg-foreground !text-background" }}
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
    <div className="mb-10 border-b border-border pb-8">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary">{kicker}</p>
      <h1 className="mt-3 text-4xl font-bold tracking-tight md:text-5xl">{title}</h1>
      {children && <div className="mt-4 max-w-3xl text-lg text-muted-foreground">{children}</div>}
    </div>
  );
}
