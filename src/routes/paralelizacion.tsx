import { createFileRoute } from "@tanstack/react-router";
import { Bar, CartesianGrid, ComposedChart, Legend, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { PageHeader } from "@/components/SiteNav";
import { ENVIRONMENT, PARALLEL } from "@/lib/experiment";

export const Route = createFileRoute("/paralelizacion")({
  head: () => ({
    meta: [
      { title: "Paralelización de características — COIL-100 Lab" },
      { name: "description", content: "Tiempos, speedup, eficiencia y throughput actualizados para extraer características COIL-100 con 1, 2 y 4 procesos." },
      { property: "og:title", content: "Paralelización de características — COIL-100 Lab" },
      { property: "og:description", content: "Comparativa reproducible de extracción HOG y LBP en el escenario B del notebook." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Paralelizacion,
});

const tt = { background: "var(--card)", border: "1px solid var(--border)", fontFamily: "JetBrains Mono", fontSize: 12 };

function Paralelizacion() {
  const data = PARALLEL.map((r) => ({ ...r, ideal: r.processes, eff: r.efficiency * 100 }));
  return (
    <div>
      <PageHeader kicker="Rendimiento" title="Paralelización de la extracción">
        360 imágenes del escenario B, con calentamiento de caché y mediana de 3 repeticiones. Se comparan
        la línea secuencial y <span className="font-mono">multiprocessing.Pool</span> con chunksize 8.
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-3">
        {PARALLEL.map((r) => (
          <div key={r.processes} className="border-y border-border bg-card px-4 py-5 sm:px-5">
            <div className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
              {r.processes} {r.processes === 1 ? "núcleo" : "núcleos"}
            </div>
            <div className="mt-2 font-mono text-3xl font-bold">{r.time.toFixed(2)} s</div>
            <dl className="mt-3 grid grid-cols-3 gap-2 font-mono text-sm">
              <div><dt className="text-xs text-muted-foreground">speedup</dt><dd>{r.speedup.toFixed(4)}×</dd></div>
              <div><dt className="text-xs text-muted-foreground">eficiencia</dt><dd>{(r.efficiency * 100).toFixed(2)}%</dd></div>
              <div><dt className="text-xs text-muted-foreground">img/s</dt><dd>{r.throughput.toFixed(2)}</dd></div>
            </dl>
            <div className="mt-3 h-1.5 rounded bg-muted">
              <div className="h-full rounded bg-primary" style={{ width: `${r.efficiency * 100}%` }} />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="border-y border-border bg-card p-4">
          <h2 className="mb-2 font-bold">Speedup real vs ideal</h2>
          <div className="h-72">
            <ResponsiveContainer>
              <ComposedChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="processes" tick={{ fontSize: 11 }} label={{ value: "procesos", position: "insideBottom", offset: -2, fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} domain={[0, 4]} />
                <Tooltip contentStyle={tt} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line dataKey="ideal" name="Ideal (lineal)" stroke="var(--muted-foreground)" strokeDasharray="5 5" dot={false} />
                <Line dataKey="speedup" name="Speedup medido" stroke="var(--chart-1)" strokeWidth={3} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="border-y border-border bg-card p-4">
          <h2 className="mb-2 font-bold">Tiempo (s) y eficiencia (%)</h2>
          <div className="h-72">
            <ResponsiveContainer>
              <ComposedChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="processes" tick={{ fontSize: 11 }} />
                <YAxis yAxisId="t" tick={{ fontSize: 11 }} />
                <YAxis yAxisId="e" orientation="right" domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={tt} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar yAxisId="t" dataKey="time" name="Tiempo (s)" fill="var(--chart-2)" radius={[3, 3, 0, 0]} />
                <Line yAxisId="e" dataKey="eff" name="Eficiencia (%)" stroke="var(--chart-1)" strokeWidth={3} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="mt-8 max-w-3xl space-y-3 text-muted-foreground">
        <p>
          Con <b className="text-foreground">2 procesos</b>, el tiempo baja de {PARALLEL[0]?.time.toFixed(4)} s a {PARALLEL[1]?.time.toFixed(4)} s: speedup de {PARALLEL[1]?.speedup.toFixed(4)}× y eficiencia de {((PARALLEL[1]?.efficiency ?? 0) * 100).toFixed(2)}%.
          Con <b className="text-foreground">4 procesos</b>, el tiempo es {PARALLEL[2]?.time.toFixed(4)} s, con speedup de {PARALLEL[2]?.speedup.toFixed(4)}× y eficiencia de {((PARALLEL[2]?.efficiency ?? 0) * 100).toFixed(2)}%.
        </p>
        <p>
          El notebook informa que las características calculadas coinciden entre configuraciones. El equipo reporta {ENVIRONMENT.logicalCpus} CPU lógicas y {ENVIRONMENT.physicalCpus} físicas; el resultado medido es una mejora modesta al pasar de 2 a 4 procesos.
        </p>
      </div>

      <section className="mt-10 grid gap-4 border-y border-border py-6 sm:grid-cols-3" aria-label="Equipo de ejecución">
        <div><p className="font-mono text-[10px] uppercase text-muted-foreground">Procesador</p><p className="mt-1 text-sm font-medium">{ENVIRONMENT.logicalCpus} CPU lógicas · {ENVIRONMENT.physicalCpus} núcleos físicos</p></div>
        <div><p className="font-mono text-[10px] uppercase text-muted-foreground">Memoria</p><p className="mt-1 text-sm font-medium">{ENVIRONMENT.ramGb} GB RAM</p></div>
        <div><p className="font-mono text-[10px] uppercase text-muted-foreground">Plataforma</p><p className="mt-1 text-sm font-medium">{ENVIRONMENT.platform}</p></div>
      </section>
    </div>
  );
}
