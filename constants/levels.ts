import { LevelSchemeProps } from "./types";

export type LevelSlug = "easy" | "medium" | "hard" | "expert" | "test";

export type LevelConfig = {
  id: number;
  slug: LevelSlug;
  name: string;
  difficulty: number;
  clues: number;
  scoreMultiplier: number;
};

export const LEVEL_UNLOCK_GAMES = 3;

export const isLevelLocked = (
  levelId: number,
  scoresByLevels: { level: number; totalGames: number }[],
): boolean => {
  if (levelId <= 2) return false;
  const previousGames =
    scoresByLevels.find((score) => score.level === levelId - 1)?.totalGames ?? 0;
  return previousGames < LEVEL_UNLOCK_GAMES;
};

export const LEVEL_CONFIG: Record<number, LevelConfig> = {
  1: {
    id: 1,
    slug: "easy",
    name: "Easy",
    difficulty: 0.54,
    clues: 3,
    scoreMultiplier: 24,
  },
  2: {
    id: 2,
    slug: "medium",
    name: "Medium",
    difficulty: 0.6,
    clues: 2,
    scoreMultiplier: 40,
  },
  3: {
    id: 3,
    slug: "hard",
    name: "Hard",
    difficulty: 0.65,
    clues: 1,
    scoreMultiplier: 80,
  },
  4: {
    id: 4,
    slug: "expert",
    name: "Expert",
    difficulty: 0.7,
    clues: 1,
    scoreMultiplier: 150,
  },
};

export const getLevels = (style: LevelSchemeProps) => [
  { ...LEVEL_CONFIG[1], color: style.easy },
  { ...LEVEL_CONFIG[2], color: style.medium },
  { ...LEVEL_CONFIG[3], color: style.hard },
  { ...LEVEL_CONFIG[4], color: style.expert },
];

export const getLevelSlug = (levelId: number): LevelSlug =>
  (LEVEL_CONFIG[levelId] ?? TEST_LEVEL).slug;

export const TEST_LEVEL: LevelConfig = {
  id: 0,
  slug: "test",
  name: "Test",
  difficulty: 0.05,
  clues: 5,
  scoreMultiplier: 10,
};
