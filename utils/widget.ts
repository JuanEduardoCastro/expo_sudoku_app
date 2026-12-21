import { Board } from "@/app/Game";
import i18n from "@/i18n";
import { DailyChallenges } from "@/store/schema";
import { addDays } from "./daily";

export type WidgetStatus = "not_started" | "in_progress" | "completed";

export type WidgetData = {
  version: 1;
  date: string;
  status: WidgetStatus;
  progress: number;
  streak: number;
  streakValidUntil: string | null;
  labels: {
    title: string;
    notStarted: string;
    inProgress: string;
    completed: string;
  };
};

type WidgetInput = {
  todayKey: string;
  today: Pick<DailyChallenges, "status" | "boardState"> | null;
  currentStreak: number;
};

export const getBoardProgress = (board: Board): number => {
  const toFill = board.flat().filter((cell) => !(cell.given ?? !cell.editable));
  if (toFill.length === 0) return 0;

  const placed = toFill.filter((cell) => cell.value !== null).length;
  return Math.floor((placed / toFill.length) * 100);
};

const getProgress = (today: WidgetInput["today"]): number => {
  if (today?.status === "completed") return 100;
  if (!today?.boardState) return 0;
  return getBoardProgress(JSON.parse(today.boardState));
};

export const getWidgetData = ({ todayKey, today, currentStreak }: WidgetInput): WidgetData => {
  const status = today?.status ?? "not_started";
  const lastCompleted = status === "completed" ? todayKey : addDays(todayKey, -1);

  return {
    version: 1,
    date: todayKey,
    status,
    progress: getProgress(today),
    streak: currentStreak,
    streakValidUntil: currentStreak > 0 ? addDays(lastCompleted, 1) : null,
    labels: {
      title: i18n.t("daily.title"),
      notStarted: i18n.t("daily.statePlay"),
      inProgress: i18n.t("daily.stateInProgress"),
      completed: i18n.t("daily.stateDone"),
    },
  };
};
