// Datos extraídos del notebook (Kaggle, COIL-100).
export const CLASSES = ["obj043", "obj063", "obj068", "obj074", "obj075"] as const;
export type ClassId = (typeof CLASSES)[number];

export const CLASS_INFO: Record<ClassId, { name: string; desc: string }> = {
  obj043: { name: "Taza con sandías", desc: "Taza verde de cerámica con estampado de rodajas de sandía." },
  obj063: { name: "Pimiento rojo", desc: "Pimiento rojo brillante con tallo verde; forma redondeada." },
  obj068: { name: "Grapadora", desc: "Grapadora metálica gris clara, geometría alargada." },
  obj074: { name: "Patito de goma", desc: "Pato amarillo de goma con pico naranja." },
  obj075: { name: "Fresa", desc: "Fresa roja de juguete con hojas verdes y semillas." },
};

export type Scenario = {
  id: string;
  label: string;
  family: "Clásico" | "Deep Learning";
  split: "A" | "B";
  accuracy: number;
  f1: number;
  precision: number;
  recall: number;
  latency: number;
  p95: number;
  throughput: number;
  ram: number;
  vram?: number;
  train: number;
};

export const SCENARIOS: Scenario[] = [
  { id: "clasico_A", label: "RF HOG+LBP (A)", family: "Clásico", split: "A", accuracy: 1, f1: 1, precision: 1, recall: 1, latency: 15.219, p95: 16.536, throughput: 65.707, ram: 296.438, train: 3.036 },
  { id: "clasico_B", label: "RF HOG+LBP (B)", family: "Clásico", split: "B", accuracy: 0.9389, f1: 0.9374, precision: 0.9532, recall: 0.9389, latency: 14.882, p95: 15.799, throughput: 67.197, ram: 303.109, train: 1.848 },
  { id: "cnn_cpu_64", label: "MobileNetV2 CPU 64px", family: "Deep Learning", split: "B", accuracy: 0.9944, f1: 0.9944, precision: 0.9946, recall: 0.9944, latency: 14.089, p95: 16.348, throughput: 70.976, ram: 1563.52, train: 2.954 },
  { id: "cnn_cpu_128", label: "MobileNetV2 CPU 128px", family: "Deep Learning", split: "B", accuracy: 1, f1: 1, precision: 1, recall: 1, latency: 19.294, p95: 20.879, throughput: 51.829, ram: 1540.574, train: 5.222 },
  { id: "cnn_gpu_128", label: "MobileNetV2 GPU 128px", family: "Deep Learning", split: "B", accuracy: 1, f1: 1, precision: 1, recall: 1, latency: 7.828, p95: 8.539, throughput: 127.749, ram: 1543.555, vram: 59.888, train: 5.222 },
];

export const PARALLEL = [
  { processes: 1, time: 2.7778, speedup: 1.0, efficiency: 1.0, throughput: 129.6 },
  { processes: 2, time: 1.5224, speedup: 1.8245, efficiency: 0.9123, throughput: 236.46 },
  { processes: 4, time: 1.3948, speedup: 1.9916, efficiency: 0.4979, throughput: 258.11 },
];

const diag = (n: number) => CLASSES.map((_, i) => CLASSES.map((_, j) => (i === j ? n : 0)));

export type ConfKey = "clasico_A" | "clasico_B" | "cnn_cpu_64" | "cnn_cpu_128" | "cnn_gpu_128";
export const CONFUSION: Record<ConfKey, { title: string; matrix: number[][] }> = {
  clasico_A: { title: "Clásico RF · escenario A (fácil)", matrix: diag(12) },
  clasico_B: {
    title: "Clásico RF · escenario B (0–180° / 180–360°)",
    matrix: [
      [36, 0, 0, 0, 0],
      [0, 36, 0, 0, 0],
      [0, 0, 36, 0, 0],
      [0, 0, 0, 36, 0],
      [0, 11, 0, 0, 25],
    ],
  },
  cnn_cpu_64: {
    title: "MobileNetV2 · 64×64",
    matrix: [
      [36, 0, 0, 0, 0],
      [0, 35, 0, 0, 1],
      [0, 0, 36, 0, 0],
      [0, 0, 0, 36, 0],
      [0, 0, 0, 0, 36],
    ],
  },
  cnn_cpu_128: { title: "MobileNetV2 · 128×128 (CPU)", matrix: diag(36) },
  cnn_gpu_128: { title: "MobileNetV2 · 128×128 (GPU)", matrix: diag(36) },
};

// Preprocesado idéntico al notebook: Resize 128, ToTensor, Normalize ImageNet.
export const IMG_SIZE = 128;
export const MEAN = [0.485, 0.456, 0.406];
export const STD = [0.229, 0.224, 0.225];

export function softmax(logits: ArrayLike<number>): number[] {
  const arr = Array.from(logits);
  const m = Math.max(...arr);
  const ex = arr.map((v) => Math.exp(v - m));
  const s = ex.reduce((a, b) => a + b, 0);
  return ex.map((v) => v / s);
}

/** RGBA pixels (size×size) -> CHW float32 normalizado. */
export function toTensorData(rgba: Uint8ClampedArray, size = IMG_SIZE): Float32Array {
  const n = size * size;
  const out = new Float32Array(3 * n);
  for (let i = 0; i < n; i++) {
    for (let c = 0; c < 3; c++) {
      out[c * n + i] = ((rgba[i * 4 + c] ?? 0) / 255 - MEAN[c]!) / STD[c]!;
    }
  }
  return out;
}
