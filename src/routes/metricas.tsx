import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { PageHeader } from "@/components/SiteNav";
import { SCENARIOS, type Scenario } from "@/lib/experiment";

export const Route = createFileRoute("/metricas")({
  head: () => ({
    meta: [
      { title: "Métricas — COIL-100 Lab" },
      { name: "description", content: "Accuracy, F1, latencia, throughput y memoria de cada escenario del experimento COIL-100." },
      { property: "og:title", content: "Métricas — COIL-100 Lab" },
      { property: "og:description", content: "Tablas y gráficos comparando Random Forest y MobileNetV2 en CPU/GPU." },
    ],
  }),
  component: Metricas,
});

type Key = "accuracy" | "f1" | "latency" | "throughput" | "ram";
const METRICS: { key: Key; label: string; unit: string; fmt: (v: number) => string; better: string }[] = [
  { key: "accuracy", label: "Accuracy", unit: "%", fmt: (v) => (v * 100).toFixed(2), better: "más alto es mejor" },
  { key: "f1", label: "F1 macro", unit: "%", fmt: (v) => (v * 100).toFixed(2), better: "más alto es mejor" },
  { key: "latency", label: "Latencia media", unit: "ms", fmt: (v) => v.toFixed(2), better: "más bajo es mejor" },
  { key: "throughput", label: "Throughput", unit: "img/s", fmt: (v) => v.toFixed(1), better: "más alto es mejor" },
  { key: "ram", label: "Memoria RAM pico", unit: "MB", fmt: (v) => v.toFixed(0), better: "más bajo es mejor" },
];

const color = (s: Scenario) => (s.family === "Clásico" ? "var(--chart-2)" : s.id.includes("gpu") ? "var(--chart-1)" : "var(--chart-3)");

function Metricas() {
  const [m, setM] = useState<Key>("accuracy");
  const def = METRICS.find((x) => x.key === m)!;
  const data = SCENARIOS.map((s) => ({ name: s.label, value: s[m], s }));

  return (
    <div>
      <PageHeader kicker="Dashboard" title="Métricas clave">
        Cinco escenarios evaluados imagen a imagen. El escenario A es una partición fácil (bloques
        intercalados); B separa los ángulos 0–175° (train) de 180–355° (test).
      </PageHeader>

      <div className="flex flex-wrap gap-2">
        {METRICS.map((x) => (
          <button
            key={x.key}
            onClick={() => setM(x.key)}
            className={`rounded border px-3 py-1.5 text-sm transition-colors ${m === x.key ? "border-foreground bg-foreground text-background" : "border-border hover:border-foreground"}`}
          >
            {x.label}
          </button>
        ))}
      </div>

      <div className="mt-6 rounded border border-border bg-card p-4">
        <div className="mb-2 flex items-baseline justify-between">
          <h2 className="font-bold">{def.label} ({def.unit})</h2>
          <span className="text-xs text-muted-foreground">{def.better}</span>
        </div>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 20, right: 10, left: 0, bottom: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} interval={0} />
              <YAxis
                tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                domain={m === "accuracy" || m === "f1" ? [0.9, 1] : [0, "auto"]}
                tickFormatter={(v) => def.fmt(v)}
              />
              <Tooltip
                cursor={{ fill: "var(--muted)" }}
                contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", fontFamily: "JetBrains Mono" }}
                formatter={(v) => [`${def.fmt(Number(v))} ${def.unit}`, def.label]}
              />
              <Bar dataKey="value" radius={[3, 3, 0, 0]}>
                {data.map((d) => (
                  <Cell key={d.name} fill={color(d.s)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-2 flex gap-4 text-xs text-muted-foreground">
          <span><i className="mr-1 inline-block h-2 w-2 bg-chart-2" />Clásico</span>
          <span><i className="mr-1 inline-block h-2 w-2 bg-chart-3" />CNN CPU</span>
          <span><i className="mr-1 inline-block h-2 w-2 bg-chart-1" />CNN GPU</span>
        </div>
      </div>

      <div className="mt-10 overflow-x-auto rounded border border-border">
        <table className="w-full text-sm">
          <thead className="bg-muted text-left">
            <tr>
              {["Escenario", "Accuracy", "F1", "Latencia (ms)", "p95 (ms)", "Throughput (img/s)", "RAM (MB)", "VRAM (MB)", "Entreno (s)"].map((h) => (
                <th key={h} className="px-3 py-2 font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="font-mono">
            {SCENARIOS.map((s) => (
              <tr key={s.id} className="border-t border-border">
                <td className="px-3 py-2 font-sans font-medium">{s.label}</td>
                <td className="px-3 py-2">{(s.accuracy * 100).toFixed(1)}%</td>
                <td className="px-3 py-2">{(s.f1 * 100).toFixed(1)}%</td>
                <td className="px-3 py-2">{s.latency.toFixed(2)}</td>
                <td className="px-3 py-2">{s.p95.toFixed(2)}</td>
                <td className="px-3 py-2">{s.throughput.toFixed(1)}</td>
                <td className="px-3 py-2">{s.ram.toFixed(0)}</td>
                <td className="px-3 py-2">{s.vram ? s.vram.toFixed(1) : "—"}</td>
                <td className="px-3 py-2">{s.train.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-3">
        <Insight title="Precisión">La CNN a 128 px alcanza 100% donde el clásico cae a 93.9% en el escenario difícil.</Insight>
        <Insight title="Velocidad">En GPU la CNN es ~1.9× más rápida que el clásico (7.8 ms vs 14.9 ms). En CPU a 128 px es la más lenta.</Insight>
        <Insight title="Memoria">PyTorch eleva la RAM a ~1.5 GB frente a ~300 MB del clásico; en GPU solo usa ~60 MB de VRAM.</Insight>
      </div>
    </div>
  );
}

function Insight({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded border border-border bg-card p-5">
      <h3 className="font-mono text-xs uppercase tracking-widest text-primary">{title}</h3>
      <p className="mt-2 text-sm">{children}</p>
    </div>
  );
}
