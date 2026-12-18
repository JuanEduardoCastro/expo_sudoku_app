import { DailySummary } from "@/utils/daily";
import { DailyChallenges } from "./schema";

export interface UseNotificationMessageStateTypes {
  notification: {
    message: string | null;
    type: "warning" | "error" | "success" | null;
  };
  setNotification: (notification: {
    message: string;
    type: "warning" | "error" | "success";
  }) => void;
  resetNotification: () => void;
}

export interface UseBoardStateTypes {
  level: number;
  factor: number;
  errors: number;
  score: number;
  setLevel: (level: number) => void;
  setFactor: (factor: number) => void;
  setErrors: (errors: number) => void;
  setScore: (score: number) => void;
  resetBoard: () => void;
}

export interface UseGameScoresTypes {
  gameScore: {
    errorCount: number;
    points: number;
    level: number;
    time: number;
  };
  globalScores: {
    maxPoints: number;
    totalGames: number;
    perfectGames: number;
    goodGames: number;
    completedGames: number;
    totalTimePlay: number;
  };
  scoresByLevels: ScoresLevels[];
  setGameScore: (gameScore: {
    errorCount: number;
    points: number;
    level: number;
    time: number;
  }) => void;
  setGlobalScores: (globalScores: {
    maxPoints: number;
    totalGames: number;
    perfectGames: number;
    goodGames: number;
    completedGames: number;
    totalTimePlay: number;
  }) => void;
  setScoresByLevels: (scoresByLevels: ScoresLevels[]) => void;
  loadFromDatabase: () => Promise<void>;
  resetGameScores: () => Promise<void>;
}

interface ScoresLevels {
  level: number;
  name: string;
  maxPoints: number;
  totalGames: number;
  bestTime: number;
  avgTime: number;
  streak: number;
}

export interface SavedGameAwareness extends UseBoardStateTypes {
  hasSavedGame: boolean;
  savedGameLevel: number | null;
  setHasSavedGame: (hasSavedGame: boolean) => void;
  setSavedGameLevel: (level: number | null) => void;
}

export interface UseDailyStoreTypes {
  todayKey: string;
  today: DailyChallenges | null;
  summary: DailySummary;
  loadDaily: () => Promise<void>;
}
