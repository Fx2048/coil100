import { createFileRoute } from "@tanstack/react-router";
import { Bar, CartesianGrid, ComposedChart, Legend, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { PageHeader } from "@/components/SiteNav";
import { PARALLEL } from "@/lib/experiment";

export const Route = createFileRoute("/paralelizacion")({
  head: () => ({
    meta: [
      { title: "Paralelización y speedup — COIL-100 Lab" },
      { name: "description", content: "Speedup y eficiencia de la extracción HOG+LBP con 1, 2 y 4 procesos." },
      { property: "og:title", content: "Paralelización y speedup — COIL-100 Lab" },
      { property: "og:description", content: "Comparativa de tiempos, speedup y eficiencia en 1, 2 y 4 núcleos." },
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
        360 imágenes procesadas con <span className="font-mono">multiprocessing.Pool</span> (fork,
        chunksize 8), mediana de 3 repeticiones, en una máquina con 4 CPUs.
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-3">
        {PARALLEL.map((r) => (
          <div key={r.processes} className="rounded border border-border bg-card p-5">
            <div className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
              {r.processes} {r.processes === 1 ? "núcleo" : "núcleos"}
            </div>
            <div className="mt-2 font-mono text-3xl font-bold">{r.time.toFixed(2)} s</div>
            <dl className="mt-3 grid grid-cols-3 gap-2 font-mono text-sm">
              <div><dt className="text-xs text-muted-foreground">speedup</dt><dd>{r.speedup.toFixed(2)}×</dd></div>
              <div><dt className="text-xs text-muted-foreground">efic.</dt><dd>{(r.efficiency * 100).toFixed(0)}%</dd></div>
              <div><dt className="text-xs text-muted-foreground">img/s</dt><dd>{r.throughput.toFixed(0)}</dd></div>
            </dl>
            <div className="mt-3 h-1.5 rounded bg-muted">
              <div className="h-full rounded bg-primary" style={{ width: `${r.efficiency * 100}%` }} />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="rounded border border-border bg-card p-4">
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
        <div className="rounded border border-border bg-card p-4">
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
          Con <b className="text-foreground">2 procesos</b> el speedup es casi lineal (1.82×, 91% de
          eficiencia). Con <b className="text-foreground">4 procesos</b> apenas mejora (1.99×) y la
          eficiencia cae al 50%.
        </p>
        <p>
          Causas probables: los 4 vCPU de Kaggle son 2 núcleos físicos con hyper-threading, el coste
          de crear procesos y serializar resultados, y el acceso a disco compartido. Los vectores
          resultantes fueron idénticos en todas las configuraciones.
        </p>
      </div>
    </div>
  );
}
