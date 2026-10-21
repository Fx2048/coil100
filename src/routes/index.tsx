import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/SiteNav";
import { SCENARIOS, CLASSES, CLASS_INFO } from "@/lib/experiment";
import { EXAMPLES } from "@/lib/examples";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "COIL-100 Lab — Resumen del experimento" },
      { name: "description", content: "Clásico (Random Forest + HOG/LBP) frente a MobileNetV2 en CPU y GPU sobre 5 clases de COIL-100." },
      { property: "og:title", content: "COIL-100 Lab — Resumen del experimento" },
      { property: "og:description", content: "Comparativa de precisión, latencia, throughput y memoria entre visión clásica y deep learning." },
    ],
  }),
  component: Index,
});

function Stat({ value, label, sub }: { value: string; label: string; sub?: string }) {
  return (
    <div className="border-l-2 border-primary pl-4">
      <div className="font-mono text-3xl font-bold">{value}</div>
      <div className="text-sm font-medium">{label}</div>
      {sub && <div className="text-xs text-muted-foreground">{sub}</div>}
    </div>
  );
}

function Index() {
  const classicB = SCENARIOS.find((s) => s.id === "clasico_B")!;
  const gpu = SCENARIOS.find((s) => s.id === "cnn_gpu_128")!;
  return (
    <div>
      <PageHeader kicker="Experimento · Kaggle · COIL-100" title="¿Visión clásica o deep learning?">
        Clasificamos 5 objetos de COIL-100 vistos desde ángulos nunca vistos en entrenamiento
        (train 0–175°, test 180–355°) con un Random Forest sobre HOG + LBP + histogramas HSV y con
        MobileNetV2 por transfer learning.
      </PageHeader>

      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        <Stat value={`${(classicB.accuracy * 100).toFixed(1)}%`} label="Accuracy clásico (B)" sub="falla en la fresa" />
        <Stat value="100%" label="Accuracy MobileNetV2" sub="128×128, CPU y GPU" />
        <Stat value={`${gpu.latency.toFixed(1)} ms`} label="Latencia GPU" sub={`${gpu.throughput.toFixed(0)} img/s`} />
        <Stat value="1.99×" label="Speedup 4 núcleos" sub="extracción de features" />
      </div>

      <section className="mt-14 grid gap-10 md:grid-cols-2">
        <div>
          <h2 className="text-2xl font-bold">Enfoque clásico</h2>
          <p className="mt-2 text-muted-foreground">
            Imagen a 128×128 → histogramas HSV (96) + HOG (9 orient., celdas 16×16) + LBP uniforme
            (10) = <span className="font-mono text-foreground">1 870 features</span>. Random Forest
            de 100 árboles. Ligero (~300 MB RAM) pero sensible a cambios de punto de vista.
          </p>
        </div>
        <div>
          <h2 className="text-2xl font-bold">Deep Learning</h2>
          <p className="mt-2 text-muted-foreground">
            MobileNetV2 preentrenado en ImageNet, última capa sustituida por 5 salidas. 8 épocas,
            Adam lr=1e-4, <span className="font-mono text-foreground">2.23 M parámetros</span>{" "}
            (~8.5 MB). Evaluado en 64×64 y 128×128, en CPU y GPU.
          </p>
        </div>
      </section>

      <section className="mt-14">
        <h2 className="text-2xl font-bold">Las 5 clases</h2>
        <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-5">
          {CLASSES.map((c) => (
            <figure key={c} className="overflow-hidden rounded border border-border bg-card">
              <img src={EXAMPLES[c]} alt={CLASS_INFO[c].name} className="aspect-square w-full object-cover" />
              <figcaption className="p-2 text-sm">
                <span className="font-mono text-xs text-primary">{c}</span>
                <div className="font-medium">{CLASS_INFO[c].name}</div>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <div className="mt-14 flex flex-wrap gap-3">
        <Link to="/metricas" className="rounded bg-foreground px-5 py-2.5 font-medium text-background hover:opacity-90">
          Ver métricas
        </Link>
        <Link to="/clasificador" className="rounded bg-primary px-5 py-2.5 font-medium text-primary-foreground hover:opacity-90">
          Probar el clasificador en vivo
        </Link>
      </div>
    </div>
  );
}
