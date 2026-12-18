import { gameScoresService, levelStatsService } from "@/store/dbServices";
import { useGameScoresStore } from "@/store/store_zustand";

jest.mock("@/store/dbServices", () => ({
  __esModule: true,
  globalStatsService: { get: jest.fn().mockResolvedValue(null) },
  levelStatsService: { getAll: jest.fn() },
  gameScoresService: { getAverageTimeByLevel: jest.fn() },
  dailyService: {},
  clearAllData: jest.fn(),
}));

const levelRow = (level: number, totalGames: number) => ({
  id: level,
  level,
  name: "Easy",
  maxPoints: 500,
  totalGames,
  bestTime: 90,
  currentStreak: 1,
  updatedAt: new Date(),
});

describe("useGameScoresStore.loadFromDatabase", () => {
  it("adds the average time per level, 0 for levels without games", async () => {
    jest.mocked(levelStatsService.getAll).mockResolvedValue([levelRow(1, 2), levelRow(2, 0)]);
    jest.mocked(gameScoresService.getAverageTimeByLevel).mockResolvedValue({ 1: 120 });

    await useGameScoresStore.getState().loadFromDatabase();

    const [easy, medium] = useGameScoresStore.getState().scoresByLevels;
    expect(easy.avgTime).toBe(120);
    expect(medium.avgTime).toBe(0);
  });
});
