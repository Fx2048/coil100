import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader } from "@/components/SiteNav";
import { Button } from "@/components/ui/button";
import { BATCH_SIZES, CLASSES, CLASS_INFO, ENVIRONMENT, SCENARIOS, type Scenario } from "@/lib/experiment";
import { EXAMPLES, OVERVIEW_URL } from "@/lib/examples";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "COIL-100 Lab — Experimento de visión por computador" },
      { name: "description", content: "Explora el nuevo benchmark COIL-100: cinco objetos, dos particiones por ángulo y la comparación entre Random Forest y MobileNetV2." },
      { property: "og:title", content: "COIL-100 Lab — Experimento de visión por computador" },
      { property: "og:description", content: "Cinco objetos del COIL-100 evaluados con ángulos conocidos y no vistos, en CPU y GPU." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [split, setSplit] = useState<"A" | "B">("B");
  const classic = SCENARIOS.find((scenario) => scenario.family === "Clásico" && scenario.split === split);
  const cnn = SCENARIOS.find((scenario) => scenario.id === "cnn_gpu_128");
  const gpuBatch = BATCH_SIZES.find((result) => result.device === "GPU" && result.batchSize === 32);

  return (
    <div>
      <section className="grid items-center gap-7 lg:grid-cols-[0.92fr_1.08fr] lg:gap-10">
        <div className="py-2">
          <p className="font-mono text-[11px] uppercase text-primary">COIL-100 · Experimento reproducible · Kaggle</p>
          <h1 className="mt-4 max-w-2xl text-4xl font-bold leading-[1.05] sm:text-5xl lg:text-[3.35rem]">
            Cinco objetos.<br />
            <span className="text-primary">Ángulos que no se vieron.</span>
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground">
            Comparamos Random Forest con HOG + LBP y MobileNetV2. El reto: reconocer los mismos objetos desde vistas reservadas para la prueba.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button asChild>
              <Link to="/metricas">Explorar resultados</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/clasificador">Abrir clasificador</Link>
            </Button>
          </div>
          <p className="mt-5 font-mono text-[11px] text-muted-foreground">No es detección ni reconocimiento de objetos abiertos.</p>
        </div>
        <figure className="relative overflow-hidden border border-border bg-card">
          <img src={OVERVIEW_URL} alt="Vista de referencia de los 100 objetos del dataset COIL-100" className="block aspect-[1.12/1] w-full object-cover" />
          <figcaption className="absolute inset-x-0 bottom-0 flex flex-wrap items-center justify-between gap-2 bg-foreground/90 px-4 py-3 font-mono text-[10px] uppercase text-background sm:px-5">
            <span>COIL-100 · vista de referencia</span>
            <span>100 objetos / 7 200 imágenes</span>
          </figcaption>
        </figure>
      </section>

      <section aria-label="Indicadores del experimento" className="mt-9 grid grid-cols-2 border-y border-border sm:grid-cols-4">
        <Stat value={`${((classic?.accuracy ?? 0) * 100).toFixed(1)}%`} label={`RF · escenario ${split}`} note={split === "B" ? "ángulos no vistos" : "vistas intercaladas"} />
        <Stat value={`${((cnn?.accuracy ?? 0) * 100).toFixed(0)}%`} label="MobileNetV2 · 128 px" note="CPU y GPU · escenario B" />
        <Stat value={`${(cnn?.latency ?? 0).toFixed(2)} ms`} label="Latencia GPU" note={`${(cnn?.throughput ?? 0).toFixed(1)} imágenes/s`} />
        <Stat value={`${(gpuBatch?.throughput ?? 0).toFixed(0)}`} label="Imágenes/s · lote 32" note="MobileNetV2 · GPU" />
      </section>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] uppercase text-muted-foreground">Partición para comparar el enfoque clásico</p>
          <div className="mt-2 flex gap-2">
            <Button size="sm" variant={split === "A" ? "default" : "outline"} onClick={() => setSplit("A")}>A · intercalada</Button>
            <Button size="sm" variant={split === "B" ? "default" : "outline"} onClick={() => setSplit("B")}>B · ángulos reservados</Button>
          </div>
        </div>
        <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
          En B se entrena con 0–175° y se prueba con 180–355°. Cada modelo se evalúa con las mismas cinco clases.
        </p>
      </div>

      <section className="mt-12 border-t border-border pt-7">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] uppercase text-primary">Muestras del experimento</p>
            <h2 className="mt-1 text-2xl font-bold">Cinco clases seleccionadas</h2>
          </div>
          <Button asChild variant="ghost" size="sm"><Link to="/galeria">Ver galería completa →</Link></Button>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-5">
          {CLASSES.map((classId) => (
            <figure key={classId} className="overflow-hidden border border-border bg-card">
              <img src={EXAMPLES[classId]} alt={CLASS_INFO[classId].name} className="aspect-square w-full object-cover" />
              <figcaption className="border-t border-border px-3 py-2">
                <span className="font-mono text-[10px] text-primary">{classId}</span>
                <div className="text-sm font-medium">{CLASS_INFO[classId].name}</div>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="mt-12 grid gap-6 border-y border-border py-7 md:grid-cols-3">
        <Finding title="El ángulo importa">
          El Random Forest acierta al 100% con vistas intercaladas; en B baja a 93.9% cuando los ángulos de prueba no aparecen en entrenamiento.
        </Finding>
        <Finding title="Más resolución, más detalle">
          MobileNetV2 alcanza 100% a 128×128. A 64×64 conserva 98.9% y registra dos errores en las 180 imágenes de prueba.
        </Finding>
        <Finding title="El lote cambia el ritmo">
          En GPU, procesar 32 imágenes por lote alcanza {gpuBatch?.throughput.toFixed(0) ?? "—"} imágenes/s; la evaluación imagen a imagen mide 137.8 imágenes/s.
        </Finding>
      </section>

      <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 font-mono text-[10px] uppercase text-muted-foreground">
        <span>{ENVIRONMENT.logicalCpus} CPU lógicas · {ENVIRONMENT.physicalCpus} físicas</span>
        <span>{ENVIRONMENT.ramGb} GB RAM</span>
        <span>{ENVIRONMENT.gpu}</span>
      </div>
    </div>
  );
}

function Stat({ value, label, note }: { value: string; label: string; note: string }) {
  return (
    <div className="border-r border-border px-3 py-4 first:pl-0 last:border-r-0 sm:px-5">
      <div className="font-mono text-2xl font-bold tabular-nums sm:text-3xl">{value}</div>
      <div className="mt-1 text-xs font-semibold sm:text-sm">{label}</div>
      <div className="mt-1 text-[11px] text-muted-foreground">{note}</div>
    </div>
  );
}

function Finding({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border-l-2 border-primary pl-4">
      <h3 className="font-mono text-xs uppercase">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{children}</p>
    </div>
  );
}