import { describe, expect, it } from "vitest";
import { softmax, toTensorData, CONFUSION, SCENARIOS } from "@/lib/experiment";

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
});
