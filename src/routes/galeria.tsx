import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader } from "@/components/SiteNav";
import { CLASSES, CLASS_INFO, type ClassId } from "@/lib/experiment";
import { EXAMPLES, OVERVIEW_URL } from "@/lib/examples";

export const Route = createFileRoute("/galeria")({
  head: () => ({
    meta: [
      { title: "Galería COIL-100 — COIL-100 Lab" },
      { name: "description", content: "Mapa de los 100 objetos de COIL-100 y detalle de las 5 clases seleccionadas." },
      { property: "og:title", content: "Galería COIL-100 — COIL-100 Lab" },
      { property: "og:description", content: "Los 100 objetos del dataset y las 5 clases del experimento." },
    ],
  }),
  component: Galeria,
});

const SELECTED = [43, 63, 68, 74, 75];

function Galeria() {
  const [sel, setSel] = useState<ClassId>("obj063");
  return (
    <div>
      <PageHeader kicker="Dataset" title="Galería COIL-100">
        100 objetos fotografiados sobre fondo negro cada 5° en una plataforma giratoria (72 vistas
        por objeto, 7 200 imágenes). Las 5 clases del experimento están resaltadas.
      </PageHeader>

      <div className="grid gap-8 lg:grid-cols-[1.3fr_1fr]">
        <div className="relative overflow-hidden rounded border border-border">
          <img src={OVERVIEW_URL} alt="Mapa de los 100 objetos COIL-100" className="block w-full" />
          <div className="absolute inset-0 grid grid-cols-10 grid-rows-10">
            {Array.from({ length: 100 }, (_, i) => {
              const n = i + 1;
              const id = `obj${String(n).padStart(3, "0")}` as ClassId;
              const isSel = SELECTED.includes(n);
              return isSel ? (
                <button
                  key={n}
                  onClick={() => setSel(id)}
                  title={CLASS_INFO[id].name}
                  className={`border-2 transition-colors ${sel === id ? "border-primary bg-primary/20" : "border-primary/70 hover:bg-primary/10"}`}
                />
              ) : (
                <div key={n} className="bg-background/40" />
              );
            })}
          </div>
        </div>

        <div>
          <div className="grid grid-cols-5 gap-2">
            {CLASSES.map((c) => (
              <button key={c} onClick={() => setSel(c)} className={`overflow-hidden rounded border-2 ${sel === c ? "border-primary" : "border-transparent"}`}>
                <img src={EXAMPLES[c]} alt={CLASS_INFO[c].name} className="aspect-square w-full object-cover" />
              </button>
            ))}
          </div>
          <div className="mt-6 rounded border border-border bg-card p-5">
            <img src={EXAMPLES[sel]} alt={CLASS_INFO[sel].name} className="mx-auto w-48 rounded" />
            <p className="mt-4 font-mono text-sm text-primary">{sel}</p>
            <h2 className="text-2xl font-bold">{CLASS_INFO[sel].name}</h2>
            <p className="mt-2 text-muted-foreground">{CLASS_INFO[sel].desc}</p>
            <dl className="mt-4 grid grid-cols-3 gap-2 font-mono text-sm">
              <div><dt className="text-xs text-muted-foreground">vistas</dt><dd>72</dd></div>
              <div><dt className="text-xs text-muted-foreground">train (B)</dt><dd>36</dd></div>
              <div><dt className="text-xs text-muted-foreground">test (B)</dt><dd>36</dd></div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
