import { createSeededRandom } from "./random";

export const DAILY_GENERATOR_VERSION = 1;

const DAY_MS = 86_400_000;
const pad = (value: number) => String(value).padStart(2, "0");

export const getDateKey = (date: Date = new Date()): string =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const keyToUtcMs = (key: string) => {
  const [year, month, day] = key.split("-").map(Number);
  return Date.UTC(year, month - 1, day);
};

const utcMsToKey = (ms: number) => {
  const date = new Date(ms);
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
};

export const addDays = (key: string, days: number): string =>
  utcMsToKey(keyToUtcMs(key) + days * DAY_MS);

export const getDailySeed = (key: string) => `daily-v${DAILY_GENERATOR_VERSION}-${key}`;

export const getDailyRandom = (key: string) => createSeededRandom(getDailySeed(key));

const LEVEL_BY_WEEKDAY = [4, 1, 1, 2, 2, 3, 3] as const;

export const getDailyLevel = (key: string): number =>
  LEVEL_BY_WEEKDAY[new Date(keyToUtcMs(key)).getUTCDay()];

export const getStreaks = (completedKeys: string[], todayKey: string) => {
  const days = [...new Set(completedKeys)].sort();

  let best = 0;
  let run = 0;
  days.forEach((key, index) => {
    run = index > 0 && addDays(days[index - 1], 1) === key ? run + 1 : 1;
    best = Math.max(best, run);
  });

  const completed = new Set(days);
  let cursor = completed.has(todayKey) ? todayKey : addDays(todayKey, -1);
  let current = 0;
  while (completed.has(cursor)) {
    current++;
    cursor = addDays(cursor, -1);
  }

  return { current, best };
};

export const getMsUntilTomorrow = (now: Date = new Date()): number => {
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return tomorrow.getTime() - now.getTime();
};

export type DailySummary = {
  currentStreak: number;
  bestStreak: number;
  totalCompleted: number;
  bestTime: number;
};

export const getDailySummary = (
  completed: { date: string; timeSeconds: number }[],
  todayKey: string,
): DailySummary => {
  const { current, best } = getStreaks(
    completed.map((day) => day.date),
    todayKey,
  );

  const times = completed.map((day) => day.timeSeconds).filter((seconds) => seconds > 0);

  return {
    currentStreak: current,
    bestStreak: best,
    totalCompleted: completed.length,
    bestTime: times.length > 0 ? Math.min(...times) : 0,
  };
};
