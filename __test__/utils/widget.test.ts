import { Board } from "@/app/Game";
import i18n from "@/i18n";
import { getBoardProgress, getWidgetData } from "@/utils/widget";

const buildBoard = (toFill: number, placed: number): Board =>
  Array.from({ length: 9 }, (_, row) =>
    Array.from({ length: 9 }, (_, col) => {
      const index = row * 9 + col;
      const given = index >= toFill;
      const filled = given || index < placed;
      return { row, col, value: filled ? 1 : null, editable: !filled, given };
    }),
  );

const todayKey = "2026-12-31";

afterEach(async () => {
  await i18n.changeLanguage("en");
});

describe("getBoardProgress", () => {
  it("counts only the cells the player has to fill", () => {
    expect(getBoardProgress(buildBoard(40, 0))).toBe(0);
    expect(getBoardProgress(buildBoard(40, 10))).toBe(25);
  });

  it("rounds down, so an unfinished board never shows 100", () => {
    expect(getBoardProgress(buildBoard(56, 55))).toBe(98);
  });
});

describe("getWidgetData", () => {
  it("keeps yesterday's streak alive until today when not started", () => {
    expect(getWidgetData({ todayKey, today: null, currentStreak: 3 })).toMatchObject({
      date: todayKey,
      status: "not_started",
      progress: 0,
      streak: 3,
      streakValidUntil: "2026-12-31",
    });
  });

  it("reads the progress from the saved board", () => {
    const today = {
      status: "in_progress" as const,
      boardState: JSON.stringify(buildBoard(40, 20)),
    };

    expect(getWidgetData({ todayKey, today, currentStreak: 0 })).toMatchObject({
      status: "in_progress",
      progress: 50,
      streakValidUntil: null,
    });
  });

  it("extends the streak to tomorrow once completed", () => {
    const today = { status: "completed" as const, boardState: null };

    expect(getWidgetData({ todayKey, today, currentStreak: 4 })).toMatchObject({
      status: "completed",
      progress: 100,
      streakValidUntil: "2027-01-01",
    });
  });

  it("sends the labels in the app language", async () => {
    await i18n.changeLanguage("es");

    expect(getWidgetData({ todayKey, today: null, currentStreak: 0 }).labels).toEqual({
      title: "Desafío diario",
      notStarted: "Sin jugar todavía",
      inProgress: "En curso",
      completed: "¡Listo! Vuelve mañana",
    });
  });
});
