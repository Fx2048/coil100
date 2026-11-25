import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import type { InferenceSession } from "onnxruntime-web";
import { PageHeader } from "@/components/SiteNav";
import { Button } from "@/components/ui/button";
import { CLASSES, CLASS_INFO, IMG_SIZE, softmax, toTensorData } from "@/lib/experiment";
import { EXAMPLES } from "@/lib/examples";

export const Route = createFileRoute("/clasificador")({
  head: () => ({
    meta: [
      { title: "Clasificador en vivo — COIL-100 Lab" },
      { name: "description", content: "Prueba MobileNetV2 en tu navegador con onnxruntime-web: sube una imagen, toma una foto con tu cámara y ve las probabilidades por clase." },
      { property: "og:title", content: "Clasificador en vivo — COIL-100 Lab" },
      { property: "og:description", content: "Inferencia ONNX directamente en el navegador sobre las 5 clases de COIL-100, con imagen subida o foto en vivo." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Clasificador,
});

type Result = { probs: number[]; ms: number };
type Mode = "upload" | "camera";
const ORT_VERSION = "1.30.0";

function Clasificador() {
  const sessionRef = useRef<InferenceSession | null>(null);
  const ortRef = useRef<typeof import("onnxruntime-web") | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const snapCanvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [error, setError] = useState("");
  const [loadMs, setLoadMs] = useState(0);
  const [mode, setMode] = useState<Mode>("upload");
  const [camError, setCamError] = useState("");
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
        const session = await ort.InferenceSession.create("/mobilenet_128_single.onnx", {
  executionProviders: ["wasm"],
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
    return () => {
      cancelled = true;
      stopCamera();
    };
  }, []);

  const startCamera = async () => {
    setCamError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment", width: { ideal: 1280 }, height: { ideal: 1280 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
    } catch (e) {
      console.error(e);
      setCamError(
        e instanceof DOMException && (e.name === "NotAllowedError" || e.name === "PermissionDeniedError")
          ? "Permiso denegado: permite el acceso a la cámara en tu navegador e inténtalo de nuevo."
          : "No se pudo acceder a la cámara. Comprueba que hay una conectada y que el sitio usa HTTPS.",
      );
      setMode("upload");
    }
  };

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  };

  const switchMode = (m: Mode) => {
    if (m === mode) return;
    stopCamera();
    setCamError("");
    setMode(m);
    if (m === "upload") setResult(null);
  };

  const capture = useCallback(() => {
    const video = videoRef.current;
    const snap = snapCanvasRef.current;
    if (!video || !snap || !video.videoWidth) return;
    const side = Math.min(video.videoWidth, video.videoHeight);
    const sx = (video.videoWidth - side) / 2;
    const sy = (video.videoHeight - side) / 2;
    snap.width = IMG_SIZE;
    snap.height = IMG_SIZE;
    const ctx = snap.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, sx, sy, side, side, 0, 0, IMG_SIZE, IMG_SIZE);
    setResult(null);
    setSrc(snap.toDataURL("image/jpeg", 0.92));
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
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) throw new Error("No se pudo preparar el área de imagen.");
      // 1. Obtener dimensiones reales de la imagen
      const w = img.naturalWidth || img.width;
      const h = img.naturalHeight || img.height;

      // 2. Determinar el lado menor para el recorte cuadrado
      const side = Math.min(w, h);
      const sx = (w - side) / 2;
      const sy = (h - side) / 2;

      // 3. Limpiar canvas previo y dibujar el recorte central escalado a 128x128
      ctx.clearRect(0, 0, IMG_SIZE, IMG_SIZE);
      ctx.drawImage(img, sx, sy, side, side, 0, 0, IMG_SIZE, IMG_SIZE);
      const { data } = ctx.getImageData(0, 0, IMG_SIZE, IMG_SIZE);
      const tensor = new ort.Tensor("float32", toTensorData(data), [1, 3, IMG_SIZE, IMG_SIZE]);
      const inputName = session.inputNames[0];
      const outputName = session.outputNames[0];
      if (!inputName || !outputName) throw new Error("El modelo no contiene una entrada o salida válida.");
      const out = await session.run({ [inputName]: tensor });
      const output = out[outputName];
      if (!output) throw new Error("El modelo no devolvió una predicción.");
      const logits = output.data as Float32Array;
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
  const topClass = top >= 0 ? CLASSES[top] : undefined;

  return (
    <div>
      <PageHeader kicker="Demo · onnxruntime-web" title="Clasificador en vivo">
        MobileNetV2 (128×128) ejecutándose en tu navegador. La imagen nunca sale de tu equipo: puedes subirla o tomar una foto con tu cámara.
      </PageHeader>

      <div className="mb-6 font-mono text-xs">
        {status === "loading" && <span className="text-muted-foreground">● Cargando modelo (~9 MB)…</span>}
        {status === "ready" && <span className="text-accent">● Modelo listo en {loadMs.toFixed(0)} ms · WASM CPU</span>}
        {status === "error" && <span className="text-destructive">● No se pudo cargar el modelo: {error}</span>}
      </div>

      <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Modo de entrada">
        <Button
          type="button"
          size="sm"
          variant={mode === "upload" ? "default" : "outline"}
          aria-pressed={mode === "upload"}
          onClick={() => switchMode("upload")}
        >
          Subir imagen
        </Button>
        <Button
          type="button"
          size="sm"
          variant={mode === "camera" ? "default" : "outline"}
          aria-pressed={mode === "camera"}
          onClick={() => { switchMode("camera"); void startCamera(); }}
        >
          Cámara en vivo
        </Button>
      </div>

      {mode === "camera" && camError && (
        <p className="mb-4 rounded border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">{camError}</p>
      )}

      <div className="grid gap-8 lg:grid-cols-2">
        <div>
          {mode === "upload" ? (
            <>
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
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                    key={c}
                    onClick={() => { setResult(null); setSrc(EXAMPLES[c]); }}
                  aria-pressed={src === EXAMPLES[c]}
                    aria-label={`Ejemplo ${CLASS_INFO[c].name}`}
                  className={`h-auto min-w-0 overflow-hidden rounded-none p-0 ${src === EXAMPLES[c] ? "ring-2 ring-primary" : "opacity-75 hover:opacity-100"}`}
                  >
                    <img src={EXAMPLES[c]} alt={CLASS_INFO[c].name} className="aspect-square w-full object-cover" />
                </Button>
                ))}
              </div>
            </>
          ) : (
            <>
              <div className="relative aspect-square overflow-hidden rounded border-2 border-border bg-card">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className={`h-full w-full object-cover ${camError ? "hidden" : ""}`}
                />
                {camError && (
                  <div className="flex h-full items-center justify-center p-6 text-center text-sm text-muted-foreground">
                    Sin señal de cámara
                  </div>
                )}
              </div>
              <div className="mt-3 flex items-center gap-3">
                <Button
                  type="button"
                  size="sm"
                  onClick={capture}
                  disabled={!!camError}
                >
                  Capturar y clasificar
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => { stopCamera(); void startCamera(); }}
                >
                  Reiniciar cámara
                </Button>
              </div>
              <p className="mt-3 text-xs text-muted-foreground">
                Si la imagen capturada sale borrosa, sostén el objeto firme y con buena luz antes de capturar.
              </p>
            </>
          )}
          <canvas ref={canvasRef} width={IMG_SIZE} height={IMG_SIZE} className="hidden" />
          <canvas ref={snapCanvasRef} className="hidden" />
        </div>

        <div className="rounded border border-border bg-card p-6">
          {!result || !topClass ? (
            <p className="text-muted-foreground">
              {busy ? "Clasificando…" : mode === "camera" ? "Toma una foto del objeto para ver la predicción." : "Elige una imagen para ver la predicción."}
            </p>
          ) : (
            <>
              <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Predicción</p>
              <h2 className="mt-1 text-3xl font-bold">{CLASS_INFO[topClass].name}</h2>
              <p className="font-mono text-sm text-primary">
                {topClass} · {((result.probs[top] ?? 0) * 100).toFixed(1)}%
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
                El modelo solo conoce estas 5 clases: con cualquier otra imagen (o una foto en vivo) elegirá la más parecida.
                El tiempo incluye preprocesado e inferencia.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
