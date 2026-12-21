import GameBoard from "@/components/grid/GameBoard";
import useGameBoard from "@/hooks/useGameBoard";
import i18n from "@/i18n";
import { act, fireEvent, render } from "@testing-library/react-native";

jest.mock("@/hooks/useGameBoard", () => ({ __esModule: true, default: jest.fn() }));
jest.mock("expo-router", () => ({ useRouter: () => ({ back: jest.fn(), push: jest.fn() }) }));

const emptyBoard = Array.from({ length: 9 }, (_, row) =>
  Array.from({ length: 9 }, (_, col) => ({ row, col, value: null, editable: true, given: false })),
);

const hookResult = (overrides: Record<string, unknown> = {}) =>
  ({
    board: emptyBoard,
    selectedCell: null,
    highlightedCells: new Set<string>(),
    spin: null,
    clueCell: null,
    activeNumber: null,
    errorCell: null,
    remainingClues: 3,
    noCluesModal: false,
    setNoCluesModal: jest.fn(),
    gameCompleteModal: false,
    setGameCompleteModal: jest.fn(),
    streakBrokeModal: false,
    setStreakBrokeModal: jest.fn(),
    handleCellPress: jest.fn(),
    handleClickNumberPad: jest.fn(),
    handleGoBackAndSaveCurrent: jest.fn(),
    handleClueCount: jest.fn(),
    completedNumbers: new Set<number>(),
    levelString: "Easy",
    score: 0,
    errors: 0,
    factor: 24,
    timer: 0,
    formatTimer: () => "00:00",
    notification: { message: null, type: null },
    isNewScoreRecord: false,
    isNewTimeRecord: false,
    padShake: null,
    clearFlight: jest.fn(),
    flight: null,
    paused: false,
    pauseGame: jest.fn(),
    resumeGame: jest.fn(),
    streak: 0,
    streakBroken: false,
    notesMode: false,
    toggleNotesMode: jest.fn(),
    ...overrides,
  }) as unknown as ReturnType<typeof useGameBoard>;

const renderBoard = () =>
  render(<GameBoard generatedBoard={emptyBoard} solution={emptyBoard} level={1} />);

describe("GameBoard — clue button", () => {
  afterEach(async () => {
    await act(async () => {
      await i18n.changeLanguage("en");
    });
  });

  it("reads the clues left, not the visible caption", async () => {
    jest.mocked(useGameBoard).mockReturnValue(hookResult({ remainingClues: 3 }));
    const { getByLabelText, queryByLabelText } = await renderBoard();

    expect(getByLabelText("Clues remaining: 3")).toBeTruthy();
    expect(queryByLabelText("CLUES")).toBeNull(); // the 2026-12-14 bug
  });

  it("updates the label as clues are spent", async () => {
    jest.mocked(useGameBoard).mockReturnValue(hookResult({ remainingClues: 1 }));
    const { getByLabelText } = await renderBoard();

    expect(getByLabelText("Clues remaining: 1")).toBeTruthy();
  });

  it("is translated", async () => {
    await act(async () => {
      await i18n.changeLanguage("es");
    });
    jest.mocked(useGameBoard).mockReturnValue(hookResult({ remainingClues: 2 }));
    const { getByLabelText } = await renderBoard();

    expect(getByLabelText("Pistas restantes: 2")).toBeTruthy();
  });

  it("spends a clue when pressed", async () => {
    const handleClueCount = jest.fn();
    jest.mocked(useGameBoard).mockReturnValue(hookResult({ handleClueCount }));
    const { getByLabelText } = await renderBoard();

    await fireEvent.press(getByLabelText("Clues remaining: 3"));

    expect(handleClueCount).toHaveBeenCalledTimes(1);
  });
});

describe("GameBoard — pause", () => {
  it("pauses when the timer is pressed", async () => {
    const pauseGame = jest.fn();
    jest.mocked(useGameBoard).mockReturnValue(hookResult({ pauseGame }));
    const { getByLabelText } = await renderBoard();

    await fireEvent.press(getByLabelText("Pause game. Time 00:00"));

    expect(pauseGame).toHaveBeenCalledTimes(1);
  });

  it("shows the Paused modal and resumes from it", async () => {
    const resumeGame = jest.fn();
    jest.mocked(useGameBoard).mockReturnValue(hookResult({ paused: true, resumeGame }));
    const { getByText } = await renderBoard();

    expect(getByText("Paused")).toBeTruthy();
    await fireEvent.press(getByText("Resume"));

    expect(resumeGame).toHaveBeenCalledTimes(1);
  });
});

describe("GameBoard — streak", () => {
  it("shows the streak with its accessibility label", async () => {
    jest.mocked(useGameBoard).mockReturnValue(hookResult({ streak: 5 }));
    const { getByText, getByLabelText } = await renderBoard();

    expect(getByText("🔥 5")).toBeTruthy();
    expect(getByLabelText("Win streak: 5 games")).toBeTruthy();
  });

  it("hides it when there is no streak", async () => {
    jest.mocked(useGameBoard).mockReturnValue(hookResult({ streak: 0 }));
    const { queryByText } = await renderBoard();

    expect(queryByText(/🔥/)).toBeNull();
  });

  it("shows a broken streak after too many errors", async () => {
    jest.mocked(useGameBoard).mockReturnValue(hookResult({ streak: 5, streakBroken: true }));
    const { getByText, getByLabelText } = await renderBoard();

    expect(getByText("💔 5")).toBeTruthy();
    expect(getByLabelText("Streak lost. It was 5")).toBeTruthy();
  });
});

describe("GameBoard — notes", () => {
  it("toggles notes mode when pressed", async () => {
    const toggleNotesMode = jest.fn();
    jest.mocked(useGameBoard).mockReturnValue(hookResult({ toggleNotesMode }));
    const { getByLabelText } = await renderBoard();

    await fireEvent.press(getByLabelText("Notes mode"));

    expect(toggleNotesMode).toHaveBeenCalledTimes(1);
  });

  it("exposes the on state", async () => {
    jest.mocked(useGameBoard).mockReturnValue(hookResult({ notesMode: true }));
    const { getByRole } = await renderBoard();

    expect(getByRole("switch", { checked: true })).toBeTruthy();
  });
});
