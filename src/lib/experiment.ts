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
  { 
    id: "clasico_A", 
    label: "RF HOG+LBP (A)", 
    family: "Clásico", 
    split: "A", 
    accuracy: 1, 
    f1: 1, 
    precision: 1, 
    recall: 1, 
    latency: 14.2507, 
    p95: 16.4301, 
    throughput: 70.1718, 
    ram: 869.539, 
    train: 2.8291 
  },
  { 
    id: "clasico_B", 
    label: "RF HOG+LBP (B)", 
    family: "Clásico", 
    split: "B", 
    accuracy: 0.9388889, 
    f1: 0.9374284, 
    precision: 0.9531915, 
    recall: 0.9388889, 
    latency: 14.0727, 
    p95: 16.5676, 
    throughput: 71.0594, 
    ram: 871.1406, 
    train: 1.6940 
  },
  { 
    id: "cnn_cpu_64", 
    label: "MobileNetV2 CPU 64px", 
    family: "Deep Learning", 
    split: "B", 
    accuracy: 0.9777778, // 176/180 aciertos (97.78%)
    f1: 0.977709, 
    precision: 0.980000, 
    recall: 0.977778, 
    latency: 11.7359, 
    p95: 12.4784, 
    throughput: 85.2086, 
    ram: 1785.0508, 
    train: 2.7194 
  },
  { 
    id: "cnn_cpu_128", 
    label: "MobileNetV2 CPU 128px", 
    family: "Deep Learning", 
    split: "B", 
    accuracy: 1, 
    f1: 1, 
    precision: 1, 
    recall: 1, 
    latency: 16.3130, 
    p95: 17.5648, 
    throughput: 61.3009, 
    ram: 1736.9141, 
    train: 8.8478 
  },
  { 
    id: "cnn_gpu_128", 
    label: "MobileNetV2 GPU 128px", 
    family: "Deep Learning", 
    split: "B", 
    accuracy: 1, 
    f1: 1, 
    precision: 1, 
    recall: 1, 
    latency: 7.1191, 
    p95: 7.8347, 
    throughput: 140.4666, 
    ram: 1747.2188, 
    vram: 38.2832, // VRAM pico real asignada en PyTorch
    train: 8.8478 
  },
];


export const PARALLEL = [
  { processes: 1, time: 2.5730, speedup: 1.0, efficiency: 1.0, throughput: 139.9148, configuration: "Secuencial", sameFeatures: true },
  { processes: 2, time: 1.4265, speedup: 1.8037, efficiency: 0.9018, throughput: 252.3621, configuration: "Paralelo · 2 procesos", sameFeatures: true },
  { processes: 4, time: 1.3211, speedup: 1.9476, efficiency: 0.4869, throughput: 272.5015, configuration: "Paralelo · 4 procesos", sameFeatures: true },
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
  { device: "CPU", batchSize: 1, accuracy: 1, totalTime: 3.4290, latency: 19.0502, throughput: 52.4928 },
  { device: "CPU", batchSize: 8, accuracy: 1, totalTime: 1.6913, latency: 9.3964, throughput: 106.4241 },
  { device: "CPU", batchSize: 16, accuracy: 1, totalTime: 1.4481, latency: 8.0452, throughput: 124.2972 }, // Pico óptimo en CPU
  { device: "CPU", batchSize: 32, accuracy: 1, totalTime: 1.9956, latency: 11.0868, throughput: 90.1970 },
  { device: "GPU", batchSize: 1, accuracy: 1, totalTime: 1.5939, latency: 8.8549, throughput: 112.9324 },
  { device: "GPU", batchSize: 8, accuracy: 1, totalTime: 0.3613, latency: 2.0071, throughput: 498.2334 },
  { device: "GPU", batchSize: 16, accuracy: 1, totalTime: 0.3090, latency: 1.7167, throughput: 582.5086 },
  { device: "GPU", batchSize: 32, accuracy: 1, totalTime: 0.2907, latency: 1.6148, throughput: 619.2662 },
];


export const ENVIRONMENT = {
  python: "3.13.16",
  platform: "Linux · x86_64",
  logicalCpus: 4,
  physicalCpus: 2,
  ramGb: 31.35,
  pytorch: "2.11.0+cu130",
  cuda: "13.0",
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
      [36, 0, 0, 0, 0], // Taza: 36/36 aciertos
      [0, 36, 0, 0, 0], // Pimiento: 36/36 aciertos
      [0, 0, 36, 0, 0], // Grapadora: 36/36 aciertos
      [0, 0, 0, 36, 0], // Patito: 36/36 aciertos
      [0, 4, 0, 0, 32], // Fresa: 32 aciertos, 4 confundidas con pimiento
    ],
  },
  cnn_cpu_128: { title: "MobileNetV2 · 128×128 (CPU)", matrix: diag(36) },
  cnn_gpu_128: { title: "MobileNetV2 · 128×128 (GPU)", matrix: diag(36) },
};


// Preprocesado idéntico al notebook: Resize 128, ToTensor, Normalize ImageNet.
export const IMG_SIZE = 128;
export const MEAN = [0.485, 0.456, 0.406];
export const STD = [0.229, 0.224, 0.225];

export const ONNX_BENCHMARK = {
  onnxCpu: { latency: 2.3995, p95: 3.3999, throughput: 417.9258 },
  pytorchCpu: { latency: 14.7137, p95: 17.6980, throughput: 68.1061 },
  speedup: 6.13,
  latencyReductionPercent: 83.69,
  agreementPercent: 100,
  maxAbsDiff: 1.764e-5,
};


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

