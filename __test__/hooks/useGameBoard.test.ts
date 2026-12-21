import { Board } from "@/app/Game";
import { ERROR_PENALTY_MULTIPLAYER, ROW_BONUS_MULTIPLAYER } from "@/constants/scoring";
import useGameBoard from "@/hooks/useGameBoard";
import i18n from "@/i18n";
import {
  dailyService,
  saveCompletedGame,
  savedGamesService,
  settingsService,
} from "@/store/dbServices";
import { useBoardStore, useDailyStore, useGameScoresStore } from "@/store/store_zustand";
import { track } from "@/utils/analytics";
import { act, renderHook } from "@testing-library/react-native";
import { useAudioPlayer } from "expo-audio";
import { AppState } from "react-native";

jest.mock("@/utils/analytics", () => ({ track: jest.fn() }));

jest.mock("@/store/dbServices", () => ({
  __esModule: true,
  settingsService: { get: jest.fn(), set: jest.fn() },
  saveCompletedGame: jest.fn(),
  savedGamesService: { save: jest.fn(), delete: jest.fn() },
  clearAllData: jest.fn(),
  globalStatsService: {},
  levelStatsService: {},
  dailyService: { saveProgress: jest.fn(), complete: jest.fn() },
}));

jest.mock("expo-haptics", () => ({
  ImpactFeedbackStyle: { Heavy: "Heavy", Medium: "Medium" },
  NotificationFeedbackType: { Error: "Error", Success: "Success" },
  impactAsync: jest.fn(),
  notificationAsync: jest.fn(),
}));

const mockBack = jest.fn();
jest.mock("expo-router", () => ({
  useRouter: () => ({ back: mockBack }),
}));

const solutionValue = (row: number, col: number) => ((row * 3 + Math.floor(row / 3) + col) % 9) + 1;

const makeBoards = (emptyCells: [number, number][]) => {
  const isEmpty = (row: number, col: number) => emptyCells.some(([r, c]) => r === row && c === col);

  const solution: Board = Array.from({ length: 9 }, (_, row) =>
    Array.from({ length: 9 }, (_, col) => ({
      row,
      col,
      value: solutionValue(row, col),
      editable: false,
      given: true,
    })),
  );
  const board: Board = solution.map((cells) =>
    cells.map((cell) =>
      isEmpty(cell.row, cell.col) ? { ...cell, value: null, editable: true, given: false } : cell,
    ),
  );

  return { board, solution };
};

const DEFAULT_EMPTY: [number, number][] = [
  [0, 0],
  [0, 1],
  [1, 0],
];

const renderGameBoard = async (
  emptyCells: [number, number][] = DEFAULT_EMPTY,
  extraProps: { initialClues?: number; initialTimer?: number; dailyDate?: string } = {},
) => {
  const { board, solution } = makeBoards(emptyCells);
  const hook = await renderHook(() =>
    useGameBoard({ generatedBoard: board, solution, level: 1, ...extraProps }),
  );
  await act(async () => {}); // flush the async settings loads (haptic, sound)
  return hook;
};

type HookResult = Awaited<ReturnType<typeof renderGameBoard>>["result"];

const selectCell = async (result: HookResult, row: number, col: number) => {
  await act(async () => {
    result.current.handleCellPress(result.current.board[row][col]);
  });
};

const pressNumber = async (result: HookResult, number: number) => {
  await act(async () => {
    result.current.handleClickNumberPad(number);
  });
};

beforeEach(() => {
  jest.clearAllMocks();
  jest.useFakeTimers();

  (settingsService.get as jest.Mock).mockResolvedValue(null);
  (saveCompletedGame as jest.Mock).mockResolvedValue(undefined);
  (savedGamesService.save as jest.Mock).mockResolvedValue(undefined);
  (useAudioPlayer as jest.Mock).mockReturnValue({ play: jest.fn(), seekTo: jest.fn() });
  (dailyService.saveProgress as jest.Mock).mockResolvedValue(undefined);
  (dailyService.complete as jest.Mock).mockResolvedValue(undefined);

  useBoardStore.setState({ score: 0, errors: 0, factor: 0, hasSavedGame: false });
  useGameScoresStore.setState({ loadFromDatabase: jest.fn() });
  useDailyStore.setState({ loadDaily: jest.fn().mockResolvedValue(undefined) });
});

afterEach(() => {
  jest.useRealTimers();
});

describe("useGameBoard — placing numbers", () => {
  it("places a correct number, keeps the cell selected and adds points", async () => {
    const { result } = await renderGameBoard();
    const factor = result.current.factor;

    await selectCell(result, 0, 0);
    await pressNumber(result, 1);

    expect(result.current.board[0][0]).toMatchObject({ value: 1, editable: false });
    expect(result.current.selectedCell).toMatchObject({ row: 0, col: 0, value: 1 });
    expect(result.current.score).toBe(1 * factor);
    expect(result.current.flight).toMatchObject({ number: 1, row: 0, col: 0 });
    expect(result.current.errors).toBe(0);
  });

  it("rejects a wrong number: error, penalty, shake and deselect", async () => {
    useBoardStore.setState({ score: 500 });
    const { result } = await renderGameBoard();
    const factor = result.current.factor;

    await selectCell(result, 0, 0);
    await pressNumber(result, 2);

    expect(result.current.board[0][0].value).toBeNull();
    expect(result.current.errors).toBe(1);
    expect(result.current.score).toBe(Math.max(0, 500 - ERROR_PENALTY_MULTIPLAYER * factor));
    expect(result.current.padShake).toMatchObject({ number: 2 });
    expect(result.current.selectedCell).toBeNull();
    expect(result.current.notification.message).toBe(i18n.t("game.invalidNumber"));
  });

  it("asks for an empty cell when nothing is selected", async () => {
    const { result } = await renderGameBoard();

    await pressNumber(result, 5);

    expect(result.current.activeNumber).toBe(5);

    expect(result.current.notification.message).toBe(i18n.t("game.selectEmptyCell"));
  });

  it("deselects a given cell and highlights the pressed number instead", async () => {
    const { result } = await renderGameBoard();

    await selectCell(result, 0, 2); // given cell
    await pressNumber(result, 5);

    expect(result.current.selectedCell).toBeNull();
    expect(result.current.activeNumber).toBe(5);
    expect(result.current.board[0][2].value).toBe(solutionValue(0, 2));

    expect(result.current.notification.message).toBe(i18n.t("game.selectEmptyCell"));
  });
});

describe("useGameBoard — streak", () => {
  it("opens the streak-broke modal exactly once, on the 4th error", async () => {
    const { result } = await renderGameBoard();

    for (let i = 0; i < 3; i++) {
      await selectCell(result, 0, 0);
      await pressNumber(result, 2);
    }
    expect(result.current.streakBrokeModal).toBe(false);

    await selectCell(result, 0, 0);
    await pressNumber(result, 2);
    expect(result.current.errors).toBe(4);
    expect(result.current.streakBrokeModal).toBe(true);

    await act(async () => result.current.setStreakBrokeModal(false));
    await selectCell(result, 0, 0);
    await pressNumber(result, 2);
    expect(result.current.errors).toBe(5);
    expect(result.current.streakBrokeModal).toBe(false);
  });
});

describe("useGameBoard — clues", () => {
  it("reveals the solution number for 5 seconds and costs a clue", async () => {
    const { result } = await renderGameBoard();
    const cluesBefore = result.current.remainingClues;

    await selectCell(result, 0, 0);
    await act(async () => result.current.handleClueCount());

    expect(result.current.remainingClues).toBe(cluesBefore - 1);
    expect(result.current.clueCell).toBe(solutionValue(0, 0));

    await act(async () => jest.advanceTimersByTime(5000));
    expect(result.current.clueCell).toBeNull();

    expect(track).toHaveBeenCalledWith("hint_used", {
      mode: "level",
      level: 1,
      clues_left: cluesBefore - 1,
    });
  });

  it("opens the no-clues modal when none are left", async () => {
    const { result } = await renderGameBoard(DEFAULT_EMPTY, { initialClues: 0 });

    await selectCell(result, 0, 0);
    await act(async () => result.current.handleClueCount());

    expect(result.current.noCluesModal).toBe(true);
  });
});

describe("useGameBoard — bonuses and completion", () => {
  it("completing a row adds the row bonus and spins its cells", async () => {
    // Only (0,0) empty in row 0; (1,0) keeps column 0 and box 0 incomplete
    const { result } = await renderGameBoard([
      [0, 0],
      [1, 0],
    ]);
    const factor = result.current.factor;

    await selectCell(result, 0, 0);
    await pressNumber(result, 1);

    expect(result.current.score).toBe(1 * factor + ROW_BONUS_MULTIPLAYER * factor);
    for (let col = 0; col < 9; col++) {
      expect(result.current.spin?.cells.has(`0,${col}`)).toBe(true);
    }
  });

  it("finishes the game once: saves it, spins the whole board, opens the modal", async () => {
    const { result } = await renderGameBoard([[0, 0]]);

    await selectCell(result, 0, 0);
    await pressNumber(result, 1);

    expect(saveCompletedGame).toHaveBeenCalledTimes(1);
    expect(saveCompletedGame).toHaveBeenCalledWith(
      expect.objectContaining({ level: 1, errorCount: 0 }),
    );
    expect(result.current.spin?.cells.size).toBe(81);
    expect(result.current.spin?.cells.has("8,8")).toBe(true);
    expect(result.current.gameCompleteModal).toBe(false);

    await act(async () => jest.advanceTimersByTime(950));
    expect(result.current.gameCompleteModal).toBe(true);

    await act(async () => jest.advanceTimersByTime(3000));
    expect(saveCompletedGame).toHaveBeenCalledTimes(1);
    expect(savedGamesService.delete).toHaveBeenCalled();

    expect(track).toHaveBeenCalledTimes(1);
    expect(track).toHaveBeenCalledWith(
      "game_completed",
      expect.objectContaining({ level: 1, errors: 0, clues_used: 0, perfect: true }),
    );
  });
});

describe("useGameBoard — leaving the game", () => {
  it("saves the current game and goes back", async () => {
    const { result } = await renderGameBoard();

    await act(async () => {
      await result.current.handleGoBackAndSaveCurrent();
    });

    expect(savedGamesService.save).toHaveBeenCalledWith(
      expect.objectContaining({
        level: 1,
      }),
    );
    expect(useBoardStore.getState().hasSavedGame).toBe(true);
    expect(mockBack).toHaveBeenCalled();

    expect(track).toHaveBeenCalledWith("game_abandoned", {
      mode: "level",
      level: 1,
      time_seconds: 0,
      filled_pct: 96,
    });
  });
});

describe("useGameBoard — daily mode", () => {
  const DAILY = { dailyDate: "2026-12-10" };

  it("saves the result as a daily, not as a level game", async () => {
    useDailyStore.setState({
      summary: { currentStreak: 3, bestStreak: 3, totalCompleted: 3, bestTime: 120 },
    });

    const { result } = await renderGameBoard([[0, 0]], DAILY);

    await selectCell(result, 0, 0);
    await pressNumber(result, 1);
    await act(async () => {}); // flush the save promise

    expect(dailyService.complete).toHaveBeenCalledWith(
      expect.objectContaining({ date: "2026-12-10", level: 1, errorCount: 0 }),
    );
    expect(saveCompletedGame).not.toHaveBeenCalled();
    expect(useDailyStore.getState().loadDaily).toHaveBeenCalled();

    expect(track).toHaveBeenCalledWith(
      "daily_completed",
      expect.objectContaining({ level: 1, errors: 0, streak: 3 }),
    );
  });

  it("never opens the level-streak modal", async () => {
    const { result } = await renderGameBoard(DEFAULT_EMPTY, DAILY);

    for (let i = 0; i < 4; i++) {
      await selectCell(result, 0, 0);
      await pressNumber(result, 2);
    }

    expect(result.current.errors).toBe(4);
    expect(result.current.streakBrokeModal).toBe(false);
  });

  it("refreshes the daily store when the app goes to the background", async () => {
    const spy = jest.spyOn(AppState, "addEventListener");
    await renderGameBoard(DEFAULT_EMPTY, DAILY);

    await act(async () => {
      latestAppStateHandler(spy)("background");
    });

    expect(dailyService.saveProgress).toHaveBeenCalled();
    expect(useDailyStore.getState().loadDaily).toHaveBeenCalled();
  });

  it("leaving saves progress in the daily slot, not the Continue slot", async () => {
    const { result } = await renderGameBoard(DEFAULT_EMPTY, DAILY);

    await act(async () => {
      await result.current.handleGoBackAndSaveCurrent();
    });

    expect(dailyService.saveProgress).toHaveBeenCalledWith(
      expect.objectContaining({ date: "2026-12-10", level: 1 }),
    );
    expect(savedGamesService.save).not.toHaveBeenCalled();
    expect(useBoardStore.getState().hasSavedGame).toBe(false);
    expect(mockBack).toHaveBeenCalled();

    expect(track).toHaveBeenCalledWith(
      "game_abandoned",
      expect.objectContaining({ mode: "daily", level: 1 }),
    );
  });
});

const latestAppStateHandler = (spy: jest.SpyInstance) =>
  spy.mock.calls.filter(([type]) => type === "change").at(-1)![1];

describe("useGameBoard — pause", () => {
  it("stops the timer while paused and starts it again on resume", async () => {
    const { result } = await renderGameBoard();
    await selectCell(result, 0, 0); // first tap starts the timer

    await act(async () => {
      jest.advanceTimersByTime(3000);
    });
    expect(result.current.timer).toBe(3);

    await act(async () => {
      result.current.pauseGame();
    });
    expect(result.current.paused).toBe(true);

    await act(async () => {
      jest.advanceTimersByTime(5000);
    });
    expect(result.current.timer).toBe(3); // no time while paused

    await act(async () => {
      result.current.resumeGame();
    });
    expect(result.current.paused).toBe(false);

    await act(async () => {
      jest.advanceTimersByTime(2000);
    });
    expect(result.current.timer).toBe(5);
  });

  it("pauses and saves by itself when the app goes to the background", async () => {
    const spy = jest.spyOn(AppState, "addEventListener");

    const { result } = await renderGameBoard();
    await selectCell(result, 0, 0);

    await act(async () => {
      latestAppStateHandler(spy)("background");
    });

    expect(result.current.paused).toBe(true);
    expect(savedGamesService.save).toHaveBeenCalled();
  });

  it("does not auto-pause before the first move", async () => {
    const spy = jest.spyOn(AppState, "addEventListener");

    const { result } = await renderGameBoard();

    await act(async () => {
      latestAppStateHandler(spy)("inactive");
    });

    expect(result.current.paused).toBe(false);
  });
});

describe("useGameBoard — streak on the board", () => {
  const levelStats = (streak: number) => [
    { level: 1, name: "Easy", maxPoints: 0, totalGames: 5, bestTime: 0, avgTime: 0, streak },
  ];

  it("shows the level's current streak", async () => {
    useGameScoresStore.setState({ scoresByLevels: levelStats(5) });
    const { result } = await renderGameBoard();

    expect(result.current.streak).toBe(5);
    expect(result.current.streakBroken).toBe(false);
  });

  it("marks the streak as broken after the 4th error", async () => {
    useGameScoresStore.setState({ scoresByLevels: levelStats(5) });
    const { result } = await renderGameBoard();

    await act(async () => {
      useBoardStore.setState({ errors: 4 });
    });

    expect(result.current.streakBroken).toBe(true);
  });

  it("shows no streak in daily mode", async () => {
    useGameScoresStore.setState({ scoresByLevels: levelStats(5) });
    const { result } = await renderGameBoard(DEFAULT_EMPTY, { dailyDate: "2026-12-19" });

    expect(result.current.streak).toBe(0);
  });
});

describe("useGameBoard — notes", () => {
  const toggleNotes = async (result: HookResult) => {
    await act(async () => {
      result.current.toggleNotesMode();
    });
  };

  it("writes and removes notes without touching score or errors", async () => {
    const { result } = await renderGameBoard();
    await toggleNotes(result);
    await selectCell(result, 0, 0);

    await pressNumber(result, 9);
    await pressNumber(result, 1);
    expect(result.current.board[0][0].notes).toEqual([1, 9]);

    await pressNumber(result, 9);
    expect(result.current.board[0][0].notes).toEqual([1]);
    expect(result.current.board[0][0].value).toBeNull();
    expect(result.current.selectedCell).toMatchObject({ row: 0, col: 0 });
    expect(result.current.score).toBe(0);
    expect(result.current.errors).toBe(0);
  });

  it("cleans up the notes when the correct number is placed", async () => {
    const { result } = await renderGameBoard();
    await toggleNotes(result);
    await selectCell(result, 0, 1);
    await pressNumber(result, 1);
    await selectCell(result, 0, 0);
    await pressNumber(result, 1);

    await toggleNotes(result);
    await pressNumber(result, 1);

    expect(result.current.board[0][0].value).toBe(1);
    expect(result.current.board[0][0].notes).toEqual([]);
    expect(result.current.board[0][1].notes).toEqual([]);
  });

  it("keeps the notes after a wrong number", async () => {
    const { result } = await renderGameBoard();
    await toggleNotes(result);
    await selectCell(result, 0, 0);
    await pressNumber(result, 5);

    await toggleNotes(result);
    await pressNumber(result, 9);

    expect(result.current.errors).toBe(1);
    expect(result.current.board[0][0].notes).toEqual([5]);
  });

  it("turns notes off when a clue is used", async () => {
    const { result } = await renderGameBoard();
    await toggleNotes(result);
    await selectCell(result, 0, 0);

    await act(async () => {
      result.current.handleClueCount();
    });

    expect(result.current.notesMode).toBe(false);
  });

  it("saves the notes with the game", async () => {
    const { result } = await renderGameBoard();
    await toggleNotes(result);
    await selectCell(result, 0, 0);
    await pressNumber(result, 5);

    await act(async () => {
      await result.current.handleGoBackAndSaveCurrent();
    });

    const saved = (savedGamesService.save as jest.Mock).mock.calls[0][0];
    expect(JSON.parse(saved.boardState)[0][0].notes).toEqual([5]);
  });
});
