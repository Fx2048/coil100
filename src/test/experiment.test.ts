import { describe, expect, it } from "vitest";
import { BATCH_SIZES, CONFUSION, ENVIRONMENT, PARALLEL, SCENARIOS, softmax, toTensorData } from "@/lib/experiment";

describe("experiment helpers", () => {
  it("softmax sums to 1 and picks the max", () => {
    const p = softmax([1, 3, 2]);
    expect(p.reduce((a, b) => a + b, 0)).toBeCloseTo(1);
    expect(p.indexOf(Math.max(...p))).toBe(1);
  });
  it("normalizes with ImageNet mean/std in CHW order", () => {
    const t = toTensorData(new Uint8ClampedArray([255, 0, 0, 255]), 1);
    expect(t[0]).toBeCloseTo((1 - 0.485) / 0.229);
    expect(t[1]).toBeCloseTo((0 - 0.456) / 0.224);
  });
  it("classic B confusion: 11 strawberries predicted as pepper", () => {
    expect(CONFUSION.clasico_B.matrix[4]?.[1]).toBe(11);
  });
  it("GPU throughput is the highest", () => {
    const best = SCENARIOS.reduce((a, b) => (a.throughput > b.throughput ? a : b));
    expect(best.id).toBe("cnn_gpu_128");
  });
  it("matches the updated MobileNetV2 results from Nuevo_code.ipynb", () => {
    const gpu = SCENARIOS.find((scenario) => scenario.id === "cnn_gpu_128");
    const small = SCENARIOS.find((scenario) => scenario.id === "cnn_cpu_64");
    expect(gpu?.latency).toBe(7.259);
    expect(gpu?.throughput).toBe(137.7597);
    expect(gpu?.vram).toBe(92.3374);
    expect(small?.accuracy).toBe(0.9888889);
    expect(small?.f1).toBe(0.9889608);
  });
  it("records the two 64px errors as predictions for obj063", () => {
    expect(CONFUSION.cnn_cpu_64.matrix[0]?.[1]).toBe(1);
    expect(CONFUSION.cnn_cpu_64.matrix[4]?.[1]).toBe(1);
    expect(CONFUSION.cnn_cpu_64.matrix[1]?.[1]).toBe(36);
  });
  it("includes the 32-image GPU benchmark and the notebook parallel baseline", () => {
    const gpuBatch32 = BATCH_SIZES.find((result) => result.device === "GPU" && result.batchSize === 32);
    const fourProcesses = PARALLEL.find((result) => result.processes === 4);
    expect(gpuBatch32?.throughput).toBe(556.2654);
    expect(fourProcesses?.speedup).toBe(1.9346);
    expect(fourProcesses?.sameFeatures).toBe(true);
  });
  it("preserves the notebook GPU batch-32 speed and the 64px confusion count", () => {
    const gpuBatch32 = BATCH_SIZES.find((result) => result.device === "GPU" && result.batchSize === 32);
    const smallMatrix = CONFUSION.cnn_cpu_64.matrix;
    const errors = smallMatrix.reduce((sum, row, i) => sum + row.reduce((rowErrors, value, j) => rowErrors + (i === j ? 0 : value), 0), 0);
    expect(gpuBatch32?.totalTime).toBe(0.3236);
    expect(gpuBatch32?.latency).toBe(1.7977);
    expect(errors).toBe(2);
    expect(CONFUSION.cnn_gpu_128.matrix[4]?.[4]).toBe(36);
  });
  it("summarizes the hardware used in the new notebook", () => {
    expect(ENVIRONMENT.logicalCpus).toBe(4);
    expect(ENVIRONMENT.physicalCpus).toBe(2);
    expect(ENVIRONMENT.gpu).toBe("2 × Tesla T4");
  });
});
