import {
  addDays,
  getDailyLevel,
  getDailySeed,
  getDailySummary,
  getDateKey,
  getMsUntilTomorrow,
  getStreaks,
} from "@/utils/daily";

describe("getDateKey", () => {
  it("uses the local calendar date, zero-padded", () => {
    expect(getDateKey(new Date(2026, 0, 5, 23, 59))).toBe("2026-01-05");
    expect(getDateKey(new Date(2026, 11, 9, 0, 1))).toBe("2026-12-09");
  });
});

describe("addDays", () => {
  it("crosses month, year and leap-day boundaries", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
    expect(addDays("2028-02-28", 1)).toBe("2028-02-29");
    expect(addDays("2026-01-01", -1)).toBe("2025-12-31");
  });
});

describe("getDailySeed", () => {
  it("includes the generator version and the date", () => {
    expect(getDailySeed("2026-12-09")).toBe("daily-v1-2026-12-09");
  });
});

describe("getDailyLevel", () => {
  it("rotates difficulty by weekday", () => {
    expect(getDailyLevel("2026-12-07")).toBe(1); // Monday
    expect(getDailyLevel("2026-12-08")).toBe(1); // Tuesday
    expect(getDailyLevel("2026-12-09")).toBe(2); // Wednesday
    expect(getDailyLevel("2026-12-10")).toBe(2); // Thursday
    expect(getDailyLevel("2026-12-11")).toBe(3); // Friday
    expect(getDailyLevel("2026-12-12")).toBe(3); // Saturday
    expect(getDailyLevel("2026-12-13")).toBe(4); // Sunday
  });
});

describe("getStreaks", () => {
  const TODAY = "2026-12-09";

  it("is zero with no completed days", () => {
    expect(getStreaks([], TODAY)).toEqual({ current: 0, best: 0 });
  });

  it("counts a run ending today", () => {
    expect(getStreaks(["2026-12-07", "2026-12-08", "2026-12-09"], TODAY)).toEqual({
      current: 3,
      best: 3,
    });
  });

  it("keeps the streak alive until midnight when today is not played yet", () => {
    expect(getStreaks(["2026-12-07", "2026-12-08"], TODAY)).toEqual({ current: 2, best: 2 });
  });

  it("breaks the current streak after a missed day but keeps the best", () => {
    expect(getStreaks(["2026-12-01", "2026-12-02", "2026-12-03", "2026-12-07"], TODAY)).toEqual({
      current: 0,
      best: 3,
    });
  });

  it("counts across a year boundary", () => {
    expect(getStreaks(["2026-12-30", "2026-12-31", "2027-01-01"], "2027-01-01")).toEqual({
      current: 3,
      best: 3,
    });
  });

  it("ignores duplicates and order", () => {
    expect(getStreaks(["2026-12-09", "2026-12-08", "2026-12-09"], TODAY)).toEqual({
      current: 2,
      best: 2,
    });
  });
});

describe("getMsUntilTomorrow", () => {
  it("returns the time left until local midnight", () => {
    expect(getMsUntilTomorrow(new Date(2026, 11, 9, 23, 0, 0))).toBe(60 * 60 * 1000);
  });

  it("handles the last day of the year", () => {
    expect(getMsUntilTomorrow(new Date(2026, 11, 31, 23, 59, 0))).toBe(60 * 1000);
  });
});

describe("getDailySummary", () => {
  it("is empty with no completed days", () => {
    expect(getDailySummary([], "2026-12-10")).toEqual({
      currentStreak: 0,
      bestStreak: 0,
      totalCompleted: 0,
      bestTime: 0,
    });
  });

  it("combines streaks, total and best time", () => {
    const completed = [
      { date: "2026-12-08", timeSeconds: 600 },
      { date: "2026-12-09", timeSeconds: 420 },
      { date: "2026-12-10", timeSeconds: 0 }, // 0 never counts as a best time
    ];

    expect(getDailySummary(completed, "2026-12-10")).toEqual({
      currentStreak: 3,
      bestStreak: 3,
      totalCompleted: 3,
      bestTime: 420,
    });
  });
});
