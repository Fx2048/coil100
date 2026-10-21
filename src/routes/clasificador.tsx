import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import type { InferenceSession } from "onnxruntime-web";
import { PageHeader } from "@/components/SiteNav";
import { CLASSES, CLASS_INFO, IMG_SIZE, softmax, toTensorData } from "@/lib/experiment";
import { EXAMPLES } from "@/lib/examples";
import modelAsset from "@/assets/cnn_mobilenet.onnx.asset.json";
import dataAsset from "@/assets/cnn_mobilenet.onnx.data.asset.json";

export const Route = createFileRoute("/clasificador")({
  head: () => ({
    meta: [
      { title: "Clasificador en vivo — COIL-100 Lab" },
      { name: "description", content: "Prueba MobileNetV2 en tu navegador con onnxruntime-web: sube una imagen y ve las probabilidades por clase." },
      { property: "og:title", content: "Clasificador en vivo — COIL-100 Lab" },
      { property: "og:description", content: "Inferencia ONNX directamente en el navegador sobre las 5 clases de COIL-100." },
    ],
  }),
  component: Clasificador,
});

type Result = { probs: number[]; ms: number };
const ORT_VERSION = "1.30.0";

function Clasificador() {
  const sessionRef = useRef<InferenceSession | null>(null);
  const ortRef = useRef<typeof import("onnxruntime-web") | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [error, setError] = useState("");
  const [loadMs, setLoadMs] = useState(0);
  const [src, setSrc] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const t0 = performance.now();
        const ort = await import("onnxruntime-web");
        ort.env.wasm.wasmPaths = `https://cdn.jsdelivr.net/npm/onnxruntime-web@${ORT_VERSION}/dist/`;
        const session = await ort.InferenceSession.create(modelAsset.url, {
          executionProviders: ["wasm"],
          externalData: [{ path: "cnn_mobilenet.onnx.data", data: dataAsset.url }],
        });
        if (cancelled) return;
        ortRef.current = ort;
        sessionRef.current = session;
        setLoadMs(performance.now() - t0);
        setStatus("ready");
      } catch (e) {
        console.error(e);
        if (!cancelled) {
          setError(e instanceof Error ? e.message : String(e));
          setStatus("error");
        }
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const classify = useCallback(async (url: string) => {
    const session = sessionRef.current;
    const ort = ortRef.current;
    const canvas = canvasRef.current;
    if (!session || !ort || !canvas) return;
    setBusy(true);
    try {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.src = url;
      await img.decode();
      const t0 = performance.now();
      const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
      ctx.drawImage(img, 0, 0, IMG_SIZE, IMG_SIZE);
      const { data } = ctx.getImageData(0, 0, IMG_SIZE, IMG_SIZE);
      const tensor = new ort.Tensor("float32", toTensorData(data), [1, 3, IMG_SIZE, IMG_SIZE]);
      const out = await session.run({ [session.inputNames[0]!]: tensor });
      const logits = out[session.outputNames[0]!]!.data as Float32Array;
      const ms = performance.now() - t0;
      setResult({ probs: softmax(logits), ms });
    } catch (e) {
      console.error(e);
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    if (src && status === "ready") classify(src);
  }, [src, status, classify]);

  const onFile = (f?: File) => {
    if (!f) return;
    setResult(null);
    setSrc(URL.createObjectURL(f));
  };

  const top = result ? result.probs.indexOf(Math.max(...result.probs)) : -1;

  return (
    <div>
      <PageHeader kicker="Demo · onnxruntime-web" title="Clasificador en vivo">
        MobileNetV2 (128×128) ejecutándose en tu navegador. La imagen nunca sale de tu equipo.
      </PageHeader>

      <div className="mb-6 font-mono text-xs">
        {status === "loading" && <span className="text-muted-foreground">● Cargando modelo (~9 MB)…</span>}
        {status === "ready" && <span className="text-accent">● Modelo listo en {loadMs.toFixed(0)} ms · WASM CPU</span>}
        {status === "error" && <span className="text-destructive">● No se pudo cargar el modelo: {error}</span>}
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <div>
          <label
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); onFile(e.dataTransfer.files[0]); }}
            className="flex aspect-square cursor-pointer flex-col items-center justify-center overflow-hidden rounded border-2 border-dashed border-border bg-card transition-colors hover:border-primary"
          >
            {src ? (
              <img src={src} alt="Imagen a clasificar" className="h-full w-full object-contain" />
            ) : (
              <div className="p-6 text-center">
                <p className="text-lg font-medium">Arrastra una imagen o pulsa para elegir</p>
                <p className="mt-1 text-sm text-muted-foreground">JPG, PNG o WEBP</p>
              </div>
            )}
            <input type="file" accept="image/*" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
          </label>
          <p className="mt-4 text-sm font-medium">O prueba con un ejemplo:</p>
          <div className="mt-2 grid grid-cols-5 gap-2">
            {CLASSES.map((c) => (
              <button
                key={c}
                onClick={() => { setResult(null); setSrc(EXAMPLES[c]); }}
                className={`overflow-hidden rounded border-2 ${src === EXAMPLES[c] ? "border-primary" : "border-transparent hover:border-border"}`}
                aria-label={`Ejemplo ${CLASS_INFO[c].name}`}
              >
                <img src={EXAMPLES[c]} alt={CLASS_INFO[c].name} className="aspect-square w-full object-cover" />
              </button>
            ))}
          </div>
          <canvas ref={canvasRef} width={IMG_SIZE} height={IMG_SIZE} className="hidden" />
        </div>

        <div className="rounded border border-border bg-card p-6">
          {!result ? (
            <p className="text-muted-foreground">
              {busy ? "Clasificando…" : "Elige una imagen para ver la predicción."}
            </p>
          ) : (
            <>
              <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Predicción</p>
              <h2 className="mt-1 text-3xl font-bold">{CLASS_INFO[CLASSES[top]!].name}</h2>
              <p className="font-mono text-sm text-primary">
                {CLASSES[top]} · {((result.probs[top] ?? 0) * 100).toFixed(1)}%
              </p>
              <div className="mt-4 inline-block rounded bg-foreground px-3 py-1 font-mono text-sm text-background">
                {result.ms.toFixed(1)} ms
              </div>
              <ul className="mt-6 space-y-3">
                {CLASSES.map((c, i) => (
                  <li key={c}>
                    <div className="flex justify-between text-sm">
                      <span><span className="font-mono text-xs text-muted-foreground">{c}</span> {CLASS_INFO[c].name}</span>
                      <span className="font-mono">{((result.probs[i] ?? 0) * 100).toFixed(2)}%</span>
                    </div>
                    <div className="mt-1 h-2 rounded bg-muted">
                      <div
                        className={`h-full rounded transition-all ${i === top ? "bg-primary" : "bg-accent/60"}`}
                        style={{ width: `${(result.probs[i] ?? 0) * 100}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
              <p className="mt-6 text-xs text-muted-foreground">
                El modelo solo conoce estas 5 clases: con cualquier otra imagen elegirá la más parecida.
                El tiempo incluye preprocesado e inferencia.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
