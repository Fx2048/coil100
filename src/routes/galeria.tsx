import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader } from "@/components/SiteNav";
import { Button } from "@/components/ui/button";
import { CLASSES, CLASS_INFO, type ClassId } from "@/lib/experiment";
import { EXAMPLES, OVERVIEW_URL } from "@/lib/examples";

export const Route = createFileRoute("/galeria")({
  head: () => ({
    meta: [
      { title: "Galería COIL-100 — COIL-100 Lab" },
      { name: "description", content: "Mapa de los 100 objetos de COIL-100 y detalle de las 5 clases seleccionadas." },
      { property: "og:title", content: "Galería COIL-100 — COIL-100 Lab" },
      { property: "og:description", content: "Los 100 objetos del dataset y las 5 clases del experimento." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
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

      <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <section aria-label="Mapa de objetos COIL-100">
          <div className="relative overflow-hidden border border-border bg-card">
            <img src={OVERVIEW_URL} alt="Mapa de referencia de los 100 objetos COIL-100" className="block w-full" />
            <div className="absolute inset-0 grid grid-cols-10 grid-rows-10" aria-label="Objetos seleccionados resaltados">
            {Array.from({ length: 100 }, (_, i) => {
              const n = i + 1;
              const classId = CLASSES.find((candidate) => Number(candidate.slice(3)) === n);
              return classId ? (
                <Button
                  key={n}
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setSel(classId)}
                  title={CLASS_INFO[classId].name}
                  aria-label={`Seleccionar ${classId}, ${CLASS_INFO[classId].name}`}
                  aria-pressed={sel === classId}
                  className={`h-full min-w-0 rounded-none border-2 p-0 ${sel === classId ? "border-primary bg-primary/20" : "border-primary/70 bg-transparent hover:bg-primary/10"}`}
                />
              ) : <div key={n} className="bg-background/40" />;
            })}
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 font-mono text-[10px] uppercase text-muted-foreground">
            <span><i className="mr-1 inline-block size-2 border border-primary bg-primary/20" />Clases incluidas en el experimento</span>
            <span>100 objetos · 72 vistas por objeto</span>
          </div>
        </section>

        <div>
          <div className="grid grid-cols-5 gap-1 sm:gap-2" role="group" aria-label="Elegir una clase">
            {CLASSES.map((c) => (
              <Button key={c} type="button" variant="ghost" size="sm" onClick={() => setSel(c)} aria-label={`Ver ${CLASS_INFO[c].name}`} aria-pressed={sel === c} className={`h-auto min-w-0 overflow-hidden rounded-none p-0 ${sel === c ? "ring-2 ring-primary" : "opacity-75 hover:opacity-100"}`}>
                <img src={EXAMPLES[c]} alt={CLASS_INFO[c].name} className="aspect-square w-full object-cover" />
              </Button>
            ))}
          </div>
          <div className="mt-5 grid gap-5 border-y border-border bg-card p-4 sm:grid-cols-[minmax(9rem,0.8fr)_1.2fr] sm:p-5">
            <img src={EXAMPLES[sel]} alt={CLASS_INFO[sel].name} className="aspect-square w-full max-w-56 object-cover sm:mx-auto" />
            <div>
              <p className="font-mono text-sm text-primary">{sel}</p>
              <h2 className="mt-1 text-2xl font-bold">{CLASS_INFO[sel].name}</h2>
            <p className="mt-2 text-muted-foreground">{CLASS_INFO[sel].desc}</p>
            <dl className="mt-5 grid grid-cols-3 gap-2 border-t border-border pt-3 font-mono text-sm">
              <div><dt className="text-[10px] text-muted-foreground">vistas</dt><dd>72</dd></div>
              <div><dt className="text-[10px] text-muted-foreground">train · B</dt><dd>36</dd></div>
              <div><dt className="text-[10px] text-muted-foreground">test · B</dt><dd>36</dd></div>
            </dl>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
