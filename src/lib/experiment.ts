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
  { id: "clasico_A", label: "RF HOG+LBP (A)", family: "Clásico", split: "A", accuracy: 1, f1: 1, precision: 1, recall: 1, latency: 14.2583, p95: 15.3202, throughput: 70.1348, ram: 1807.809, train: 2.8176 },
  { id: "clasico_B", label: "RF HOG+LBP (B)", family: "Clásico", split: "B", accuracy: 0.9388889, f1: 0.9374284, precision: 0.9531915, recall: 0.9388889, latency: 14.4231, p95: 16.0092, throughput: 69.3331, ram: 1808.449, train: 1.7131 },
  { id: "cnn_cpu_64", label: "MobileNetV2 CPU 64px", family: "Deep Learning", split: "B", accuracy: 0.9888889, f1: 0.9889608, precision: 0.9894737, recall: 0.9888889, latency: 12.1131, p95: 13.3211, throughput: 82.5551, ram: 1845.7305, train: 2.7698 },
  { id: "cnn_cpu_128", label: "MobileNetV2 CPU 128px", family: "Deep Learning", split: "B", accuracy: 1, f1: 1, precision: 1, recall: 1, latency: 17.2652, p95: 18.4218, throughput: 57.9201, ram: 1837.9844, train: 3.4769 },
  { id: "cnn_gpu_128", label: "MobileNetV2 GPU 128px", family: "Deep Learning", split: "B", accuracy: 1, f1: 1, precision: 1, recall: 1, latency: 7.2590, p95: 7.7873, throughput: 137.7597, ram: 1838.5898, vram: 92.3374, train: 3.4769 },
];

export const PARALLEL = [
  { processes: 1, time: 2.5934, speedup: 1.0, efficiency: 1.0, throughput: 138.8, configuration: "Secuencial", sameFeatures: true },
  { processes: 2, time: 1.4797, speedup: 1.7527, efficiency: 0.8763, throughput: 243.29, configuration: "Paralelo · 2 procesos", sameFeatures: true },
  { processes: 4, time: 1.3405, speedup: 1.9346, efficiency: 0.4837, throughput: 268.55, configuration: "Paralelo · 4 procesos", sameFeatures: true },
];

export type BatchSizeResult = {
  device: "CPU" | "GPU";
  batchSize: number;
  accuracy: number;
  totalTime: number;
  latency: number;
  throughput: number;
};

export const BATCH_SIZES: BatchSizeResult[] = [
  { device: "CPU", batchSize: 1, accuracy: 1, totalTime: 3.4986, latency: 19.4368, throughput: 51.4487 },
  { device: "CPU", batchSize: 8, accuracy: 1, totalTime: 1.3792, latency: 7.6621, throughput: 130.5130 },
  { device: "CPU", batchSize: 16, accuracy: 1, totalTime: 1.4926, latency: 8.2921, throughput: 120.5967 },
  { device: "CPU", batchSize: 32, accuracy: 1, totalTime: 1.8254, latency: 10.1412, throughput: 98.6077 },
  { device: "GPU", batchSize: 1, accuracy: 1, totalTime: 1.5919, latency: 8.8441, throughput: 113.0693 },
  { device: "GPU", batchSize: 8, accuracy: 1, totalTime: 0.3830, latency: 2.1277, throughput: 469.9817 },
  { device: "GPU", batchSize: 16, accuracy: 1, totalTime: 0.3406, latency: 1.8922, throughput: 528.4889 },
  { device: "GPU", batchSize: 32, accuracy: 1, totalTime: 0.3236, latency: 1.7977, throughput: 556.2654 },
];

export const ENVIRONMENT = {
  python: "3.13.15",
  platform: "Linux · x86_64",
  logicalCpus: 4,
  physicalCpus: 2,
  ramGb: 31.35,
  pytorch: "2.11.0",
  cuda: "12.8",
  gpu: "2 × Tesla T4",
} as const;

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
      [35, 1, 0, 0, 0],
      [0, 36, 0, 0, 0],
      [0, 0, 36, 0, 0],
      [0, 0, 0, 36, 0],
      [0, 1, 0, 0, 35],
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
