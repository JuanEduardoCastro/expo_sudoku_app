import { getDailySummary, getDateKey } from "@/utils/daily";
import { create } from "zustand";
import {
  clearAllData,
  dailyService,
  gameScoresService,
  globalStatsService,
  levelStatsService,
} from "./dbServices";
import {
  SavedGameAwareness,
  UseDailyStoreTypes,
  UseGameScoresTypes,
  UseNotificationMessageStateTypes,
} from "./types";

export const useGameScoresStore = create<UseGameScoresTypes>((set: any) => ({
  gameScore: {
    errorCount: 0,
    points: 0,
    level: 0,
    time: 0,
  },
  globalScores: {
    maxPoints: 0,
    totalGames: 0,
    perfectGames: 0,
    goodGames: 0,
    completedGames: 0,
    totalTimePlay: 0,
  },
  scoresByLevels: [
    {
      level: 1,
      name: "Easy",
      maxPoints: 0,
      totalGames: 0,
      bestTime: 0,
      avgTime: 0,
      streak: 0,
    },
    {
      level: 2,
      name: "Medium",
      maxPoints: 0,
      totalGames: 0,
      bestTime: 0,
      avgTime: 0,
      streak: 0,
    },
    {
      level: 3,
      name: "Hard",
      maxPoints: 0,
      totalGames: 0,
      bestTime: 0,
      avgTime: 0,
      streak: 0,
    },
    {
      level: 4,
      name: "Expert",
      maxPoints: 0,
      totalGames: 0,
      bestTime: 0,
      avgTime: 0,
      streak: 0,
    },
  ],
  setGameScore: (gameScore) => set({ gameScore }),
  setGlobalScores: (globalScores) => set({ globalScores }),
  setScoresByLevels: (scoresByLevels) => set({ scoresByLevels }),
  resetGameScores: async () => {
    await clearAllData();
    set({
      gameScore: {
        errorCount: 0,
        points: 0,
        level: 0,
        time: 0,
      },
      globalScores: {
        maxPoints: 0,
        totalGames: 0,
        perfectGames: 0,
        goodGames: 0,
        completedGames: 0,
        totalTimePlay: 0,
      },
      scoresByLevels: [
        {
          level: 1,
          name: "Easy",
          maxPoints: 0,
          totalGames: 0,
          bestTime: 0,
          streak: 0,
        },
        {
          level: 2,
          name: "Medium",
          maxPoints: 0,
          totalGames: 0,
          bestTime: 0,
          streak: 0,
        },
        {
          level: 3,
          name: "Hard",
          maxPoints: 0,
          totalGames: 0,
          bestTime: 0,
          streak: 0,
        },
        {
          level: 4,
          name: "Expert",
          maxPoints: 0,
          totalGames: 0,
          bestTime: 0,
          streak: 0,
        },
      ],
    });
  },
  loadFromDatabase: async () => {
    const globalStats = await globalStatsService.get();
    const levelStats = await levelStatsService.getAll();
    const avgTimes = await gameScoresService.getAverageTimeByLevel();

    if (globalStats) {
      set({
        globalScores: {
          maxPoints: globalStats.maxPoints,
          totalGames: globalStats.totalGames,
          perfectGames: globalStats.perfectGames,
          goodGames: globalStats.goodGames,
          completedGames: globalStats.completedGames,
          totalTimePlay: globalStats.totalTimePlay,
        },
      });
    }

    if (levelStats.length > 0) {
      set({
        scoresByLevels: levelStats.map((stat) => ({
          level: stat.level,
          name: stat.name,
          maxPoints: stat.maxPoints,
          totalGames: stat.totalGames,
          bestTime: stat.bestTime,
          avgTime: avgTimes[stat.level] ?? 0,
          streak: stat.currentStreak,
        })),
      });
    }
  },
}));

export const useNotificationMessageStore = create<UseNotificationMessageStateTypes>((set) => ({
  notification: {
    message: null,
    type: null,
  },
  setNotification: (notification) => set({ notification }),
  resetNotification: () => set({ notification: { message: null, type: null } }),
}));

export const useBoardStore = create<SavedGameAwareness>((set) => ({
  hasSavedGame: false,
  savedGameLevel: null,
  setHasSavedGame: (hasSavedGame) => set({ hasSavedGame }),
  setSavedGameLevel: (level) => set({ savedGameLevel: level }),
  level: 0,
  factor: 0,
  errors: 0,
  score: 0,
  setLevel: (level: number) => set({ level }),
  setFactor: (factor: number) => set({ factor }),
  setErrors: (errors: number) => set({ errors }),
  setScore: (score: number) => set({ score }),
  resetBoard: () =>
    set({
      level: 0,
      factor: 0,
      errors: 0,
      score: 0,
    }),
}));

export const useDailyStore = create<UseDailyStoreTypes>((set) => ({
  todayKey: getDateKey(),
  today: null,
  summary: {
    currentStreak: 0,
    bestStreak: 0,
    totalCompleted: 0,
    bestTime: 0,
  },
  loadDaily: async () => {
    const todayKey = getDateKey();
    const today = await dailyService.get(todayKey);
    const completed = await dailyService.getCompleted();
    set({ todayKey, today, summary: getDailySummary(completed, todayKey) });
  },
}));
