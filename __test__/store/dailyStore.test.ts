import { dailyService } from "@/store/dbServices";
import { useDailyStore } from "@/store/store_zustand";

jest.mock("@/store/dbServices", () => ({
  __esModule: true,
  dailyService: { get: jest.fn(), getCompleted: jest.fn() },
  clearAllData: jest.fn(),
  globalStatsService: {},
  levelStatsService: {},
}));

beforeEach(() => {
  jest.clearAllMocks();
  jest.useFakeTimers();
  jest.setSystemTime(new Date(2026, 11, 10, 12, 0)); // local noon, Dec 10
});

afterEach(() => {
  jest.useRealTimers();
});

describe("useDailyStore.loadDaily", () => {
  it("loads today's row and the summary for the local date", async () => {
    const todayRow = { date: "2026-12-10", status: "in_progress" };
    (dailyService.get as jest.Mock).mockResolvedValue(todayRow);
    (dailyService.getCompleted as jest.Mock).mockResolvedValue([
      { date: "2026-12-08", timeSeconds: 500 },
      { date: "2026-12-09", timeSeconds: 400 },
    ]);

    await useDailyStore.getState().loadDaily();

    const state = useDailyStore.getState();
    expect(dailyService.get).toHaveBeenCalledWith("2026-12-10");
    expect(state.todayKey).toBe("2026-12-10");
    expect(state.today).toEqual(todayRow);
    expect(state.summary).toEqual({
      currentStreak: 2, // yesterday counts until midnight
      bestStreak: 2,
      totalCompleted: 2,
      bestTime: 400,
    });
  });

  it("has no row for a day not started yet", async () => {
    (dailyService.get as jest.Mock).mockResolvedValue(null);
    (dailyService.getCompleted as jest.Mock).mockResolvedValue([]);

    await useDailyStore.getState().loadDaily();

    expect(useDailyStore.getState().today).toBeNull();
    expect(useDailyStore.getState().summary.currentStreak).toBe(0);
  });
});
