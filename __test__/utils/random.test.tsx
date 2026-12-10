import { createSeededRandom, hashSeed, mulberry32 } from "@/utils/random";

describe("hashSeed", () => {
  it("is stable for the same text", () => {
    expect(hashSeed("daily-v1-2026-01-01")).toBe(hashSeed("daily-v1-2026-01-01"));
  });

  it("differs for different texts", () => {
    expect(hashSeed("daily-v1-2026-01-01")).not.toBe(hashSeed("daily-v1-2026-01-02"));
  });
});

describe("mulberry32", () => {
  it("repeats the same sequence for the same seed", () => {
    const a = mulberry32(42);
    const b = mulberry32(42);

    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });

  it("returns numbers in [0, 1)", () => {
    const random = mulberry32(7);
    for (let i = 0; i < 1000; i++) {
      const value = random();
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });
});

describe("createSeededRandom — golden values", () => {
  it("produces the known sequence for a fixed seed", () => {
    expect(hashSeed("daily-v1-2026-01-01")).toBe(3050425245);

    const random = createSeededRandom("daily-v1-2026-01-01");
    expect(random()).toBeCloseTo(0.03727851412259042, 12);
    expect(random()).toBeCloseTo(0.665729163447395, 12);
    expect(random()).toBeCloseTo(0.4834572330582887, 12);
  });
});
