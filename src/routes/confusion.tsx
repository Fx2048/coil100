import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader } from "@/components/SiteNav";
import { Button } from "@/components/ui/button";
import { CLASSES, CLASS_INFO, CONFUSION, type ConfKey } from "@/lib/experiment";
import { EXAMPLES } from "@/lib/examples";

export const Route = createFileRoute("/confusion")({
  head: () => ({
    meta: [
      { title: "Matrices de confusión — COIL-100 Lab" },
      { name: "description", content: "Matrices de confusión interactivas y el caso del pimiento (obj063) y la fresa (obj075)." },
      { property: "og:title", content: "Matrices de confusión — COIL-100 Lab" },
      { property: "og:description", content: "Cómo la CNN resolvió la confusión pimiento–fresa del enfoque clásico." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Confusion,
});

function Confusion() {
  const [key, setKey] = useState<ConfKey>("clasico_B");
  const [cell, setCell] = useState<[number, number] | null>(null);
  const { matrix, title } = CONFUSION[key];
  const max = Math.max(...matrix.flat());
  const rowSum = (i: number) => (matrix[i] ?? []).reduce((a, b) => a + b, 0);
  const at = (i: number, j: number) => matrix[i]?.[j] ?? 0;
  const cls = (i: number) => CLASSES[i] ?? CLASSES[0];
  const total = matrix.reduce((sum, row) => sum + row.reduce((rowSumValue, value) => rowSumValue + value, 0), 0);
  const correct = matrix.reduce((sum, row, i) => sum + (row[i] ?? 0), 0);
  const accuracy = total > 0 ? (correct / total) * 100 : 0;
  const confusionKeys: ConfKey[] = ["clasico_A", "clasico_B", "cnn_cpu_64", "cnn_cpu_128", "cnn_gpu_128"];

  return (
    <div>
      <PageHeader kicker="Errores" title="Matrices de confusión">
        Las filas son la clase real y las columnas la predicción. Selecciona cualquier celda para consultar su recuento.
      </PageHeader>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Modelo para la matriz">
        {confusionKeys.map((confusionKey) => (
          <Button
            key={confusionKey}
            size="sm"
            variant={key === confusionKey ? "default" : "outline"}
            aria-pressed={key === confusionKey}
            onClick={() => { setKey(confusionKey); setCell(null); }}
          >
            {CONFUSION[confusionKey].title}
          </Button>
        ))}
      </div>

      <div className="mt-6 grid gap-7 xl:grid-cols-[minmax(0,1.05fr)_minmax(18rem,0.95fr)]">
        <section className="border-y border-border bg-card p-4 sm:p-5" aria-labelledby="matrix-title">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div><p className="font-mono text-[10px] uppercase text-primary">Matriz seleccionada</p><h2 id="matrix-title" className="mt-1 font-bold">{title}</h2></div>
            <p className="font-mono text-sm tabular-nums">Accuracy <b>{accuracy.toFixed(2)}%</b></p>
          </div>
          <div className="grid w-full max-w-[28rem] grid-cols-[2.75rem_repeat(5,minmax(0,1fr))] gap-1 font-mono text-[10px] sm:text-xs">
            <div />
            {CLASSES.map((classId) => <div key={classId} className="pb-1 text-center text-muted-foreground">{classId.slice(3)}</div>)}
            {matrix.map((row, i) => (
              <div key={i} className="contents">
                <div className="flex items-center pr-1 text-muted-foreground">{cls(i).slice(3)}</div>
                {row.map((v, j) => {
                  const active = cell?.[0] === i && cell?.[1] === j;
                  const off = i !== j && v > 0;
                  return (
                    <Button
                      key={j}
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setCell([i, j])}
                      aria-label={`${CLASS_INFO[cls(i)].name} clasificado como ${CLASS_INFO[cls(j)].name}: ${v}`}
                      aria-pressed={active}
                      className={`aspect-square h-auto w-full min-w-0 rounded-sm p-0 font-mono text-xs font-bold sm:text-sm ${off ? "bg-primary/15 hover:bg-primary/25" : v > 0 ? "bg-accent/20 hover:bg-accent/30" : "bg-muted text-muted-foreground hover:bg-muted/80"} ${active ? "ring-2 ring-foreground ring-offset-1 ring-offset-card" : ""}`}
                      style={{
                        opacity: v === 0 ? 0.72 : 0.45 + (v / max) * 0.55,
                      }}
                    >
                      {v}
                    </Button>
                  );
                })}
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-muted-foreground">Filas: clase real · Columnas: predicción · diagonal: aciertos</p>
        </section>

        <section className="min-h-56 border-y border-border bg-card p-5" aria-live="polite" aria-label="Detalle de la celda seleccionada">
          {cell ? (
            <>
              <p className="font-mono text-[10px] uppercase text-muted-foreground">Detalle de la selección</p>
              <div className="flex items-center gap-3">
                <img src={EXAMPLES[cls(cell[0])]} alt={CLASS_INFO[cls(cell[0])].name} className="size-20 object-cover" />
                <span className="font-mono text-xl">→</span>
                <img src={EXAMPLES[cls(cell[1])]} alt={CLASS_INFO[cls(cell[1])].name} className="size-20 object-cover" />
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
            <div><p className="font-mono text-[10px] uppercase text-muted-foreground">Detalle de la selección</p><p className="mt-5 text-muted-foreground">Selecciona una celda para ver la clase real, la predicción y su porcentaje.</p></div>
          )}
        </section>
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
            (30.6%) con el pimiento: recall de la fresa 0.69 y precisión del pimiento 0.77. Ambos son
            objetos rojos, redondeados y con verde en la parte superior; sus histogramas HSV son casi
            idénticos y, vistos desde ángulos no entrenados (180–355°), HOG y LBP no captan bien la
            textura de semillas frente a la superficie lisa del pimiento.
          </p>
          <p className="mt-3 text-muted-foreground">
            MobileNetV2 a 128×128 clasifica correctamente las cinco clases en este conjunto de prueba. A
64×64 registra cuatro errores: cuatro fresas se predicen erróneamente como pimiento (recall de
la fresa 88.9% y precisión del pimiento 90.0%), mientras que la taza se clasifica al 100%.
La matriz permite comparar esos resultados con cada clase por separado.

          </p>
        </div>
      </section>
    </div>
  );
}
