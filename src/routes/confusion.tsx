import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader } from "@/components/SiteNav";
import { CLASSES, CLASS_INFO, CONFUSION, type ConfKey } from "@/lib/experiment";
import { EXAMPLES } from "@/lib/examples";

export const Route = createFileRoute("/confusion")({
  head: () => ({
    meta: [
      { title: "Matrices de confusión — COIL-100 Lab" },
      { name: "description", content: "Matrices de confusión interactivas y el caso del pimiento (obj063) y la fresa (obj075)." },
      { property: "og:title", content: "Matrices de confusión — COIL-100 Lab" },
      { property: "og:description", content: "Cómo la CNN resolvió la confusión pimiento–fresa del enfoque clásico." },
    ],
  }),
  component: Confusion,
});

function Confusion() {
  const [key, setKey] = useState<ConfKey>("clasico_B");
  const [cell, setCell] = useState<[number, number] | null>([4, 1]);
  const { matrix, title } = CONFUSION[key];
  const max = Math.max(...matrix.flat());
  const rowSum = (i: number) => (matrix[i] ?? []).reduce((a, b) => a + b, 0);
  const at = (i: number, j: number) => matrix[i]?.[j] ?? 0;
  const cls = (i: number) => CLASSES[i]!;

  return (
    <div>
      <PageHeader kicker="Errores" title="Matrices de confusión">
        Pulsa una celda para ver qué se predijo para cada clase real.
      </PageHeader>

      <div className="flex flex-wrap gap-2">
        {Object.entries(CONFUSION).map(([k, v]) => (
          <button
            key={k}
            onClick={() => { setKey(k as ConfKey); setCell(null); }}
            className={`rounded border px-3 py-1.5 text-sm ${key === k ? "border-foreground bg-foreground text-background" : "border-border hover:border-foreground"}`}
          >
            {v.title}
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[auto_1fr]">
        <div className="rounded border border-border bg-card p-4">
          <h2 className="mb-3 font-bold">{title}</h2>
          <div className="grid grid-cols-[auto_repeat(5,minmax(0,1fr))] gap-1 font-mono text-xs">
            <div />
            {CLASSES.map((c) => <div key={c} className="pb-1 text-center text-muted-foreground">{c.slice(3)}</div>)}
            {matrix.map((row, i) => (
              <div key={i} className="contents">
                <div className="flex items-center pr-2 text-muted-foreground">{cls(i).slice(3)}</div>
                {row.map((v, j) => {
                  const active = cell?.[0] === i && cell?.[1] === j;
                  const off = i !== j && v > 0;
                  return (
                    <button
                      key={j}
                      onClick={() => setCell([i, j])}
                      className={`flex h-14 w-14 items-center justify-center rounded-sm text-sm font-bold transition-transform hover:scale-105 sm:h-16 sm:w-16 ${active ? "ring-2 ring-foreground ring-offset-2 ring-offset-card" : ""}`}
                      style={{
                        background: v === 0 ? "var(--muted)" : `color-mix(in oklab, ${off ? "var(--primary)" : "var(--accent)"} ${20 + (v / max) * 80}%, var(--card))`,
                        color: v / max > 0.5 ? "var(--accent-foreground)" : "var(--foreground)",
                      }}
                    >
                      {v}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-muted-foreground">Filas: clase real · Columnas: predicción</p>
        </div>

        <div className="rounded border border-border bg-card p-5">
          {cell ? (
            <>
              <div className="flex items-center gap-3">
                <img src={EXAMPLES[cls(cell[0])]} alt="" className="h-20 w-20 rounded object-cover" />
                <span className="font-mono text-xl">→</span>
                <img src={EXAMPLES[cls(cell[1])]} alt="" className="h-20 w-20 rounded object-cover" />
              </div>
              <p className="mt-4 text-lg">
                <b>{at(cell[0], cell[1])}</b> de {rowSum(cell[0])} imágenes de{" "}
                <b>{CLASS_INFO[cls(cell[0])].name}</b> se predijeron como{" "}
                <b>{CLASS_INFO[cls(cell[1])].name}</b>{" "}
                <span className="font-mono text-muted-foreground">
                  ({((at(cell[0], cell[1]) / rowSum(cell[0])) * 100).toFixed(1)}%)
                </span>
              </p>
            </>
          ) : (
            <p className="text-muted-foreground">Selecciona una celda.</p>
          )}
        </div>
      </div>

      <section className="mt-14 grid gap-8 md:grid-cols-[1fr_1.4fr]">
        <div className="flex gap-3">
          <figure className="flex-1"><img src={EXAMPLES.obj063} alt="Pimiento" className="w-full rounded" /><figcaption className="mt-1 font-mono text-xs">obj063 · pimiento</figcaption></figure>
          <figure className="flex-1"><img src={EXAMPLES.obj075} alt="Fresa" className="w-full rounded" /><figcaption className="mt-1 font-mono text-xs">obj075 · fresa</figcaption></figure>
        </div>
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary">Caso de estudio</p>
          <h2 className="mt-2 text-2xl font-bold">El pimiento y la fresa</h2>
          <p className="mt-3 text-muted-foreground">
            En el escenario B, el Random Forest confundió <b className="text-foreground">11 de 36 fresas</b>{" "}
            (31%) con el pimiento: recall de la fresa 0.69 y precisión del pimiento 0.77. Ambos son
            objetos rojos, redondeados y con verde en la parte superior; sus histogramas HSV son casi
            idénticos y, vistos desde ángulos no entrenados (180–355°), HOG y LBP no captan bien la
            textura de semillas frente a la superficie lisa del pimiento.
          </p>
          <p className="mt-3 text-muted-foreground">
            MobileNetV2 a 128×128 los separa al <b className="text-foreground">100%</b>: sus filtros
            preentrenados capturan patrones de textura y forma más robustos al punto de vista. A
            64×64 queda un único error (un pimiento como fresa), señal de que la resolución importa
            justo para este par.
          </p>
        </div>
      </section>
    </div>
  );
}
