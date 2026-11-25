import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { PageHeader } from "@/components/SiteNav";
import { Button } from "@/components/ui/button";
import { BATCH_SIZES, ENVIRONMENT, SCENARIOS, type Scenario } from "@/lib/experiment";
import { BATCH_SIZES, ENVIRONMENT, ONNX_BENCHMARK, SCENARIOS, type Scenario } from "@/lib/experiment";

export const Route = createFileRoute("/metricas")({
  head: () => ({
    meta: [
      { title: "Métricas del experimento — COIL-100 Lab" },
      { name: "description", content: "Comparación actualizada de exactitud, F1, latencia, rendimiento y memoria para Random Forest y MobileNetV2." },
      { property: "og:title", content: "Métricas del experimento — COIL-100 Lab" },
      { property: "og:description", content: "Resultados por partición, tamaño de imagen y dispositivo, además de inferencia por lotes." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Metricas,
});

type MetricKey = "accuracy" | "f1" | "precision" | "recall" | "latency" | "throughput" | "ram" | "vram";
type MetricDefinition = {
  key: MetricKey;
  label: string;
  unit: string;
  better: string;
  read: (scenario: Scenario) => number | null;
  format: (value: number) => string;
};

const METRICS: MetricDefinition[] = [
  { key: "accuracy", label: "Accuracy", unit: "%", better: "más alto es mejor", read: (s) => s.accuracy, format: (v) => (v * 100).toFixed(2) },
  { key: "f1", label: "F1 macro", unit: "%", better: "más alto es mejor", read: (s) => s.f1, format: (v) => (v * 100).toFixed(2) },
  { key: "precision", label: "Precisión macro", unit: "%", better: "más alto es mejor", read: (s) => s.precision, format: (v) => (v * 100).toFixed(2) },
  { key: "recall", label: "Recall macro", unit: "%", better: "más alto es mejor", read: (s) => s.recall, format: (v) => (v * 100).toFixed(2) },
  { key: "latency", label: "Latencia media", unit: "ms", better: "más bajo es mejor", read: (s) => s.latency, format: (v) => v.toFixed(2) },
  { key: "throughput", label: "Throughput", unit: "img/s", better: "más alto es mejor", read: (s) => s.throughput, format: (v) => v.toFixed(1) },
  { key: "ram", label: "RAM · RSS", unit: "MB", better: "medición al evaluar", read: (s) => s.ram, format: (v) => v.toFixed(1) },
  { key: "vram", label: "VRAM", unit: "MB", better: "solo GPU", read: (s) => s.vram ?? null, format: (v) => v.toFixed(1) },
];

const BATCH_POINTS = [1, 8, 16, 32].map((batchSize) => ({
  batchSize: String(batchSize),
  CPU: BATCH_SIZES.find((result) => result.device === "CPU" && result.batchSize === batchSize)?.throughput ?? 0,
  GPU: BATCH_SIZES.find((result) => result.device === "GPU" && result.batchSize === batchSize)?.throughput ?? 0,
}));

const shortName = (scenario: Scenario) => {
  if (scenario.family === "Clásico") return `RF · ${scenario.split}`;
  const size = scenario.id.includes("64") ? "64" : "128";
  return `${scenario.id.includes("gpu") ? "GPU" : "CPU"} · ${size}`;
};

const scenarioColor = (scenario: Scenario) =>
  scenario.family === "Clásico" ? "var(--chart-2)" : scenario.id.includes("gpu") ? "var(--chart-1)" : "var(--chart-3)";

const tooltipStyle = {
  background: "var(--card)",
  border: "1px solid var(--border)",
  fontFamily: "JetBrains Mono",
  fontSize: 12,
};

function Metricas() {
  const [metricKey, setMetricKey] = useState<MetricKey>("accuracy");
  const activeMetric = METRICS.find((metric) => metric.key === metricKey) ?? METRICS.find((metric) => metric.key === "accuracy");
  if (!activeMetric) return null;
  const chartData = SCENARIOS.map((scenario) => ({
    name: shortName(scenario),
    value: activeMetric.read(scenario),
    scenario,
  }));
  const cpu64 = SCENARIOS.find((scenario) => scenario.id === "cnn_cpu_64");
  const gpu128 = SCENARIOS.find((scenario) => scenario.id === "cnn_gpu_128");
  const bestGpuBatch = BATCH_SIZES.find((result) => result.device === "GPU" && result.batchSize === 32);

  return (
    <div>
      <PageHeader kicker="Resultados · notebook actualizado" title="Métricas del experimento">
        Cinco escenarios con las particiones A/B del notebook: A mezcla ángulos para entrenamiento y prueba; B reserva
        vistas completas para medir generalización. Los lotes se comparan aparte.
      </PageHeader>

      <section aria-label="Hallazgos principales" className="grid grid-cols-2 border-y border-border sm:grid-cols-4">
        <MetricStat value={`${((cpu64?.accuracy ?? 0) * 100).toFixed(1)}%`} label="MobileNetV2 · 64 px" detail="CPU · escenario B" />
        <MetricStat value={`${((gpu128?.accuracy ?? 0) * 100).toFixed(0)}%`} label="MobileNetV2 · 128 px" detail="CPU y GPU · escenario B" />
        <MetricStat value={`${(gpu128?.latency ?? 0).toFixed(2)} ms`} label="Latencia GPU" detail="128 px · imagen a imagen" />
        <MetricStat value={`${(bestGpuBatch?.throughput ?? 0).toFixed(0)} img/s`} label="GPU · lote 32" detail="máximo throughput por lote" />
      </section>


      <section className="mt-8 border-y border-border bg-card p-5">
  <h2 className="text-xl font-bold">Optimización con ONNX Runtime CPU</h2>
  <p className="mt-1 text-sm text-muted-foreground">
    Comparativa en CPU (escenario B): PyTorch nativo vs. ONNX Runtime (5 repeticiones).
  </p>
  <div className="mt-4 grid gap-4 sm:grid-cols-3">
    <div className="border border-border p-3">
      <span className="text-xs text-muted-foreground uppercase font-mono">Speedup ONNX</span>
      <p className="text-2xl font-bold font-mono text-primary">{ONNX_BENCHMARK.speedup}×</p>
      <p className="text-xs text-muted-foreground mt-1">-{ONNX_BENCHMARK.latencyReductionPercent}% de latencia</p>
    </div>
    <div className="border border-border p-3">
      <span className="text-xs text-muted-foreground uppercase font-mono">Throughput ONNX</span>
      <p className="text-2xl font-bold font-mono">{ONNX_BENCHMARK.onnxCpu.throughput.toFixed(1)} img/s</p>
      <p className="text-xs text-muted-foreground mt-1">vs {ONNX_BENCHMARK.pytorchCpu.throughput.toFixed(1)} img/s en PyTorch</p>
    </div>
    <div className="border border-border p-3">
      <span className="text-xs text-muted-foreground uppercase font-mono">Latencia media</span>
      <p className="text-2xl font-bold font-mono">{ONNX_BENCHMARK.onnxCpu.latency.toFixed(2)} ms</p>
      <p className="text-xs text-muted-foreground mt-1">vs {ONNX_BENCHMARK.pytorchCpu.latency.toFixed(2)} ms en PyTorch</p>
    </div>
  </div>
</section>

      <section className="mt-8" aria-labelledby="scenario-metrics-heading">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] uppercase text-primary">Comparación por escenario</p>
            <h2 id="scenario-metrics-heading" className="mt-1 text-2xl font-bold">Métricas de evaluación</h2>
          </div>
          <p className="text-sm text-muted-foreground">Exactitud y F1 se expresan como porcentaje.</p>
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Métrica para comparar">
          {METRICS.map((metric) => (
            <Button
              key={metric.key}
              size="sm"
              variant={metricKey === metric.key ? "default" : "outline"}
              aria-pressed={metricKey === metric.key}
              onClick={() => setMetricKey(metric.key)}
            >
              {metric.label}
            </Button>
          ))}
        </div>

        <div className="mt-4 border-y border-border bg-card px-3 py-4 sm:px-5">
          <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="font-bold">{activeMetric.label} <span className="font-mono text-sm font-normal text-muted-foreground">({activeMetric.unit})</span></h3>
            <span className="text-xs text-muted-foreground">{activeMetric.better}</span>
          </div>
          <div className="h-72 min-w-0 sm:h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 16, right: 8, left: 4, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} interval={0} />
                <YAxis
                  tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                  domain={metricKey === "accuracy" || metricKey === "f1" || metricKey === "precision" || metricKey === "recall" ? [0.9, 1] : [0, "auto"]}
                  tickFormatter={(value) => activeMetric.format(Number(value))}
                  width={52}
                />
                <Tooltip
                  cursor={{ fill: "var(--muted)" }}
                  contentStyle={tooltipStyle}
                  formatter={(value) => [value == null ? "—" : `${activeMetric.format(Number(value))} ${activeMetric.unit}`, activeMetric.label]}
                  labelFormatter={(label) => `Escenario ${label}`}
                />
                <Bar dataKey="value" name={activeMetric.label} radius={[2, 2, 0, 0]}>
                  {chartData.map((item) => <Cell key={item.scenario.id} fill={scenarioColor(item.scenario)} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground">
            <span><i className="mr-1 inline-block size-2 bg-chart-2" />Random Forest</span>
            <span><i className="mr-1 inline-block size-2 bg-chart-3" />MobileNetV2 · CPU</span>
            <span><i className="mr-1 inline-block size-2 bg-chart-1" />MobileNetV2 · GPU</span>
            {(metricKey === "accuracy" || metricKey === "f1" || metricKey === "precision" || metricKey === "recall") && (
              <span className="sm:ml-auto">Eje vertical: 90–100%</span>
            )}
          </div>
        </div>

        <div className="mt-5 overflow-x-auto border-y border-border">
          <table className="w-full min-w-[940px] text-left text-xs sm:text-sm">
            <caption className="sr-only">Todas las métricas por escenario del notebook</caption>
            <thead className="bg-muted text-muted-foreground">
              <tr>
                {["Escenario", "Split", "Accuracy", "F1 macro", "Precisión", "Recall", "Latencia", "p95", "Imágenes/s", "RAM RSS", "VRAM", "Entreno"].map((heading) => (
                  <th key={heading} className="whitespace-nowrap px-3 py-3 font-medium">{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody className="font-mono tabular-nums">
              {SCENARIOS.map((scenario) => (
                <tr key={scenario.id} className="border-t border-border">
                  <th scope="row" className="whitespace-nowrap px-3 py-3 text-left font-sans font-medium">{scenario.label}</th>
                  <td className="px-3 py-3">{scenario.split}</td>
                  <td className="px-3 py-3">{(scenario.accuracy * 100).toFixed(2)}%</td>
                  <td className="px-3 py-3">{(scenario.f1 * 100).toFixed(2)}%</td>
                  <td className="px-3 py-3">{(scenario.precision * 100).toFixed(2)}%</td>
                  <td className="px-3 py-3">{(scenario.recall * 100).toFixed(2)}%</td>
                  <td className="px-3 py-3">{scenario.latency.toFixed(2)} ms</td>
                  <td className="px-3 py-3">{scenario.p95.toFixed(2)} ms</td>
                  <td className="px-3 py-3">{scenario.throughput.toFixed(1)}</td>
                  <td className="px-3 py-3">{scenario.ram.toFixed(1)} MB</td>
                  <td className="px-3 py-3">{scenario.vram === undefined ? "—" : `${scenario.vram.toFixed(1)} MB`}</td>
                  <td className="px-3 py-3">{scenario.train.toFixed(2)} s</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">RAM = memoria residente del proceso al terminar la evaluación; VRAM se registra para el escenario GPU. Entreno = tiempo total reportado por escenario.</p>
      </section>

      <section className="mt-12 border-t border-border pt-7" aria-labelledby="batch-heading">
        <div className="grid gap-5 lg:grid-cols-[0.7fr_1.3fr] lg:items-end">
          <div>
            <p className="font-mono text-[10px] uppercase text-primary">Inferencia por lotes · MobileNetV2</p>
            <h2 id="batch-heading" className="mt-1 text-2xl font-bold">El tamaño del lote cambia el rendimiento</h2>
            <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground">La exactitud se mantiene en 100% en los ocho registros. En GPU, el lote de 32 llega a {(bestGpuBatch?.throughput ?? 0).toFixed(1)} imágenes/s.</p>
          </div>
          <div className="h-64 min-w-0 border-y border-border bg-card px-2 py-4 sm:h-72 sm:px-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={BATCH_POINTS} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="batchSize" tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} tickFormatter={(value) => `Lote ${value}`} />
                <YAxis tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} width={48} />
                <Tooltip contentStyle={tooltipStyle} formatter={(value) => [`${Number(value).toFixed(1)} imágenes/s`, "Throughput"]} labelFormatter={(label) => `Lote ${label}`} />
                <Legend />
                <Bar dataKey="CPU" fill="var(--chart-3)" radius={[2, 2, 0, 0]} />
                <Bar dataKey="GPU" fill="var(--chart-1)" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="mt-4 overflow-x-auto border-y border-border">
          <table className="w-full min-w-[560px] text-left text-sm">
            <caption className="sr-only">Tiempos y throughput de MobileNetV2 por tamaño de lote y dispositivo</caption>
            <thead className="bg-muted text-muted-foreground"><tr>{["Dispositivo", "Lote", "Accuracy", "Tiempo total", "Latencia media", "Throughput"].map((heading) => <th key={heading} className="px-3 py-2.5 font-medium">{heading}</th>)}</tr></thead>
            <tbody className="font-mono tabular-nums">
              {BATCH_SIZES.map((result) => (
                <tr key={`${result.device}-${result.batchSize}`} className="border-t border-border">
                  <th scope="row" className="px-3 py-2.5 text-left font-sans font-medium">{result.device}</th>
                  <td className="px-3 py-2.5">{result.batchSize}</td>
                  <td className="px-3 py-2.5">{(result.accuracy * 100).toFixed(1)}%</td>
                  <td className="px-3 py-2.5">{result.totalTime.toFixed(4)} s</td>
                  <td className="px-3 py-2.5">{result.latency.toFixed(4)} ms</td>
                  <td className="px-3 py-2.5">{result.throughput.toFixed(1)} img/s</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-10 grid gap-4 border-y border-border py-6 sm:grid-cols-3" aria-label="Equipo del notebook">
        <EnvironmentFact label="Sistema" value={`${ENVIRONMENT.platform} · Python ${ENVIRONMENT.python}`} />
        <EnvironmentFact label="Procesador y memoria" value={`${ENVIRONMENT.logicalCpus} CPU lógicas / ${ENVIRONMENT.physicalCpus} físicas · ${ENVIRONMENT.ramGb} GB RAM`} />
        <EnvironmentFact label="Aceleración" value={`${ENVIRONMENT.gpu} · CUDA ${ENVIRONMENT.cuda} · PyTorch ${ENVIRONMENT.pytorch}`} />
      </section>
    </div>
  );
}

function MetricStat({ value, label, detail }: { value: string; label: string; detail: string }) {
  return (
    <div className="border-r border-border px-3 py-4 first:pl-0 last:border-r-0 sm:px-5">
      <div className="font-mono text-xl font-bold tabular-nums sm:text-2xl">{value}</div>
      <div className="mt-1 text-xs font-semibold sm:text-sm">{label}</div>
      <div className="mt-1 text-[11px] text-muted-foreground">{detail}</div>
    </div>
  );
}

function EnvironmentFact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="font-mono text-[10px] uppercase text-muted-foreground">{label}</p>
      <p className="mt-1 text-sm font-medium">{value}</p>
    </div>
  );
}
