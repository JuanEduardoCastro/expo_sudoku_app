import { Board, CellProps } from "@/app/Game";
import { GameBoardProps } from "@/components/grid/GameBoard";
import { TEST_LEVEL } from "@/constants/levels";
import {
  CLUE_COST_MULTIPLAYER,
  COL_BONUS_MULTIPLAYER,
  ERROR_PENALTY_MULTIPLAYER,
  GRID_BONUS_MULTIPLAYER,
  ROW_BONUS_MULTIPLAYER,
} from "@/constants/scoring";
import { dailyService, saveCompletedGame, savedGamesService } from "@/store/dbServices";
import {
  useBoardStore,
  useDailyStore,
  useGameScoresStore,
  useNotificationMessageStore,
} from "@/store/store_zustand";
import { track } from "@/utils/analytics";
import { checkCol, checkGame, checkGrid, checkRow, pickStartingNumber } from "@/utils/gameLogic";
import { clearNotesAfterPlacement, toggleNote } from "@/utils/notes";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { AppState, BackHandler } from "react-native";
import useHaptic from "./useHaptic";
import useLevel from "./useLevel";
import useLoadSound from "./useLoadSound";
import useTimer from "./useTimer";

const ALL_CELLS = new Set(Array.from({ length: 81 }, (_, i) => `${Math.floor(i / 9)},${i % 9}`));

const getCompletedNumbers = (board: Board) => {
  const counts: Record<number, number> = {};
  board.forEach((row) =>
    row.forEach((cell) => {
      if (cell.value !== null) {
        counts[cell.value] = (counts[cell.value] ?? 0) + 1;
      }
    }),
  );

  const completed = new Set<number>();
  for (const [num, count] of Object.entries(counts)) {
    if (count === 9) completed.add(Number(num));
  }
  return completed;
};

const getPlacementBonus = (board: Board, row: number, col: number, newNumbers: number[]) => {
  const cells = new Set<string>();
  let bonus = 0;

  if (checkRow(board, row)) {
    for (let i = 0; i < 9; i++) cells.add(`${row},${i}`);
    bonus += ROW_BONUS_MULTIPLAYER;
  }

  if (checkCol(board, col)) {
    for (let i = 0; i < 9; i++) cells.add(`${i},${col}`);
    bonus += COL_BONUS_MULTIPLAYER;
  }

  if (checkGrid(board, row, col)) {
    const startRow = Math.floor(row / 3) * 3;
    const startCol = Math.floor(col / 3) * 3;
    for (let r = startRow; r < startRow + 3; r++) {
      for (let c = startCol; c < startCol + 3; c++) cells.add(`${r},${c}`);
    }
    bonus += GRID_BONUS_MULTIPLAYER;
  }

  board.forEach((cellsRow, r) =>
    cellsRow.forEach((cell, c) => {
      if (cell.value !== null && newNumbers.includes(cell.value)) cells.add(`${r},${c}`);
    }),
  );
  return { cells, bonus };
};

const useGameBoard = ({
  generatedBoard,
  solution,
  level,
  initialTimer,
  initialClues,
  dailyDate,
}: GameBoardProps) => {
  const { t } = useTranslation();
  const { onClickHapticHeavy, onClickHapticMedium, onGameCompleteHaptic, onErrorHaptic } =
    useHaptic();
  const { playSound } = useLoadSound();
  const cluetimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const router = useRouter();

  const { notification, setNotification, resetNotification } = useNotificationMessageStore();
  const {
    score,
    setScore,
    errors,
    setErrors,
    factor,
    setFactor,
    setHasSavedGame,
    setSavedGameLevel,
  } = useBoardStore();

  const { timer, timerRunning, setTimerRunning, formatTimer, timerMultiply } =
    useTimer(initialTimer);
  const { levelString, clueCount, scoreMultiply } = useLevel(level);

  const levelStreak = useGameScoresStore(
    (state) => state.scoresByLevels.find((stat) => stat.level === level)?.streak ?? 0,
  );
  const streak = dailyDate ? 0 : levelStreak;
  const streakBroken = errors > 3;

  const [remainingClues, setRemainingClues] = useState(initialClues ?? clueCount);
  const [noCluesModal, setNoCluesModal] = useState(false);

  const [gameCompleteModal, setGameCompleteModal] = useState(false);
  const [finalScore, setFinalScore] = useState(0);

  const [streakBrokeModal, setStreakBrokeModal] = useState(false);
  const [paused, setPaused] = useState(false);

  const [notesMode, setNotesMode] = useState(false);

  const [board, setBoard] = useState<Board>(generatedBoard);

  const [selectedCell, setSelectedCell] = useState<CellProps | null>(null);
  const [highlightedCells, setHighlightedCells] = useState<Set<string>>(new Set());
  const [spin, setSpin] = useState<{ cells: Set<string>; key: number } | null>(null);

  const [clueCell, setClueCell] = useState<number | null>(null);
  const [activeNumber, setActiveNumber] = useState<number | null>(() =>
    pickStartingNumber(generatedBoard),
  );
  const [errorCell, setErrorCell] = useState<{ row: number; col: number } | null>(null);
  const [padShake, setPadShake] = useState<{ number: number; key: number } | null>(null);
  const [flight, setFlight] = useState<{
    number: number;
    row: number;
    col: number;
    key: number;
  } | null>(null);
  const [isNewScoreRecord, setIsNewScoreRecord] = useState(false);
  const [isNewTimeRecord, setIsNewTimeRecord] = useState(false);

  const solutionBoard = solution;

  const saveCurrentGame = useCallback(async () => {
    if (checkGame(board)) return;

    if (dailyDate) {
      await dailyService.saveProgress({
        date: dailyDate,
        level,
        boardState: JSON.stringify(board),
        solutionState: JSON.stringify(solutionBoard),
        score,
        errorCount: errors,
        timeSeconds: timer,
        remainingClues,
      });
      return;
    }

    await savedGamesService.save({
      level,
      boardState: JSON.stringify(board),
      solutionState: JSON.stringify(solutionBoard),
      currentScore: score,
      currentError: errors,
      elapsedTime: timer,
      remainingClues: remainingClues,
    });
  }, [level, board, solutionBoard, score, errors, timer, remainingClues, dailyDate]);

  const clearFlight = useCallback(() => setFlight(null), []);

  const pauseGame = useCallback(() => {
    if (checkGame(board)) return;
    setTimerRunning(false);
    setPaused(true);
  }, [board, setTimerRunning]);

  const resumeGame = () => {
    setPaused(false);
    setTimerRunning(true);
  };

  const toggleNotesMode = () => {
    onClickHapticMedium();
    setNotesMode((prev) => !prev);
  };

  useEffect(() => {
    return () => {
      if (cluetimeoutRef.current) clearTimeout(cluetimeoutRef.current);
    };
  }, []);

  useEffect(() => {
    const sub = AppState.addEventListener("change", (nextState) => {
      if (nextState === "background") {
        saveCurrentGame();
      }
      if (nextState !== "active" && timerRunning) {
        pauseGame();
      }
    });

    return () => sub.remove();
  }, [saveCurrentGame, pauseGame, timerRunning]);

  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => true);
    return () => sub.remove();
  }, []);

  useEffect(() => {
    if (!notification.message) return;
    const timeoutId = setTimeout(() => resetNotification(), 2000);
    return () => clearTimeout(timeoutId);
  }, [notification.message, resetNotification]);

  useEffect(() => {
    const raw = scoreMultiply - timerMultiply;
    setFactor(Math.max(1, raw));
  }, [timerMultiply, scoreMultiply, setFactor]);

  const completedNumbers = useMemo(() => getCompletedNumbers(board), [board]);

  const handleCellPress = (cell: CellProps) => {
    if (!timerRunning) {
      setTimerRunning(true);
    }
    // if (!cell.editable === true) return;

    if (selectedCell?.row === cell.row && selectedCell?.col === cell.col) {
      setSelectedCell(null);
      setHighlightedCells(new Set());
      return;
    }

    setSelectedCell(cell);

    setActiveNumber(cell.value ?? null);

    if (cell.value !== null) {
      setHighlightedCells(calculateSameNumberCells(cell, board));
    } else if (level < 3) {
      setHighlightedCells(calculateHighlightedCells(cell));
    } else {
      setHighlightedCells(new Set());
    }
  };

  const calculateHighlightedCells = (cell: CellProps) => {
    const newHighlightedCells = new Set<string>();
    const { row, col } = cell;

    for (let i = 0; i < 9; i++) {
      newHighlightedCells.add(`${row},${i}`);
      newHighlightedCells.add(`${i},${col}`);
    }

    const startRow = Math.floor(row / 3) * 3;
    const startCol = Math.floor(col / 3) * 3;
    for (let r = startRow; r < startRow + 3; r++) {
      for (let c = startCol; c < startCol + 3; c++) {
        newHighlightedCells.add(`${r},${c}`);
      }
    }

    return newHighlightedCells;
  };

  const calculateSameNumberCells = (cell: CellProps, board: Board) => {
    const matched = new Set<string>();
    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 9; col++) {
        if (board[row][col].value === cell.value) {
          matched.add(`${row},${col}`);
        }
      }
    }
    return matched;
  };

  const completeGame = (scoreBeforeTime: number) => {
    onGameCompleteHaptic();
    const computed = scoreBeforeTime + Math.floor(timer * level);
    setFinalScore(computed);
    setScore(computed);

    setTimerRunning(false);
    setSelectedCell(null);
    setHighlightedCells(new Set());
    setSpin({ cells: ALL_CELLS, key: Date.now() });

    if (dailyDate) {
      dailyService
        .complete({
          date: dailyDate,
          level,
          score: computed,
          errorCount: errors,
          timeSeconds: timer,
        })
        .then(() => useDailyStore.getState().loadDaily())
        .then(() =>
          track("daily_completed", {
            level,
            score: computed,
            time_seconds: timer,
            errors,
            streak: useDailyStore.getState().summary.currentStreak,
          }),
        )
        .catch((error) => {
          __DEV__ && console.error("Error saving daily: ", error);
        });
    } else if (level !== TEST_LEVEL.id) {
      const prevLevelStats = useGameScoresStore
        .getState()
        .scoresByLevels.find((levelScore) => levelScore.level === level);

      const newScoreRecord = computed > (prevLevelStats?.maxPoints ?? 0);
      const newTimeRecord =
        (prevLevelStats?.bestTime ?? 0) === 0 || timer < (prevLevelStats?.bestTime ?? Infinity);
      setIsNewScoreRecord(newScoreRecord);
      setIsNewTimeRecord(newTimeRecord);
      track("game_completed", {
        level,
        score: computed,
        time_seconds: timer,
        errors,
        clues_used: clueCount - remainingClues,
        perfect: errors === 0,
      });
      saveCompletedGame({ level, points: computed, timeSeconds: timer, errorCount: errors })
        .then(() => {
          __DEV__ && console.log("game saved to database");
          useGameScoresStore.getState().loadFromDatabase();
          savedGamesService.delete();
          setHasSavedGame(false);
          setSavedGameLevel(null);
        })
        .catch((error) => {
          __DEV__ && console.error("Error saving game:", error);
        });
    }
    setTimeout(() => setGameCompleteModal(true), 950);
  };

  const handleClickNumberPad = (number: number) => {
    setActiveNumber(number);
    if (!selectedCell) {
      setNotification({
        message: t("game.selectEmptyCell"),
        type: "warning",
      });
      playSound();
      onClickHapticHeavy();
      return;
    } else {
      if (!selectedCell.editable) {
        setSelectedCell(null);
        setHighlightedCells(new Set());
        setNotification({ message: t("game.selectEmptyCell"), type: "warning" });
        playSound();
        onClickHapticHeavy();
        return;
      }

      if (notesMode) {
        const { row, col } = selectedCell;
        const newBoard = toggleNote(board, row, col, number);
        setBoard(newBoard);
        setSelectedCell(newBoard[row][col]);
        playSound();
        onClickHapticMedium();
        return;
      }

      const checkNumberInCell = solutionBoard[selectedCell.row][selectedCell.col].value === number;
      // const checkNumberInCell = isValid(board, selectedCell!.row, selectedCell!.col, number);

      if (checkNumberInCell) {
        playSound();
        onClickHapticHeavy();
        const { row, col } = selectedCell;
        const placedBoard = board.map((cells, rowIndex) =>
          cells.map((cell, cellIndex) =>
            rowIndex === row && cellIndex === col
              ? { ...cell, value: number, editable: false }
              : cell,
          ),
        );

        const newBoard = clearNotesAfterPlacement(placedBoard, row, col, number);

        setBoard(newBoard);
        setFlight({ number, row, col, key: Date.now() });

        if (cluetimeoutRef.current) {
          clearTimeout(cluetimeoutRef.current);
          cluetimeoutRef.current = null;
        }
        setClueCell(null);

        const newNumbers = [...getCompletedNumbers(newBoard)].filter(
          (num) => !completedNumbers.has(num),
        );
        const { cells, bonus } = getPlacementBonus(newBoard, row, col, newNumbers);
        if (cells.size > 0) setSpin({ cells, key: Date.now() });

        const newScore = score + number * factor + bonus * factor;
        setScore(newScore);

        const placeCell = newBoard[row][col];
        setSelectedCell(placeCell);
        setActiveNumber(number);
        setHighlightedCells(calculateSameNumberCells(placeCell, newBoard));

        if (checkGame(newBoard)) completeGame(newScore);
      } else {
        setErrorCell({ row: selectedCell.row, col: selectedCell.col });
        setPadShake({ number, key: Date.now() });
        setTimeout(() => setErrorCell(null), 1000);
        const newErrors = errors + 1;
        setErrors(newErrors);
        setScore(Math.max(0, score - ERROR_PENALTY_MULTIPLAYER * factor));
        if (newErrors === 4 && !dailyDate) setStreakBrokeModal(true);
        playSound();
        onErrorHaptic();
        setSelectedCell(null);
        setHighlightedCells(new Set());
        setActiveNumber(null);
        setNotification({
          message: t("game.invalidNumber"),
          type: "warning",
        });
      }
    }
  };

  const handleGoBackAndSaveCurrent = async () => {
    const filledCells = board.flat().filter((cell) => cell.value !== null).length;
    track("game_abandoned", {
      mode: dailyDate ? "daily" : "level",
      level,
      time_seconds: timer,
      filled_pct: Math.round((filledCells / 81) * 100),
    });
    await saveCurrentGame();
    if (dailyDate) {
      await useDailyStore.getState().loadDaily();
    } else {
      setHasSavedGame(true);
      setSavedGameLevel(level);
    }
    router.back();
  };

  const handleClueCount = () => {
    if (remainingClues === 0) {
      setNoCluesModal(true);
      return;
    }
    if (selectedCell !== null) {
      setRemainingClues((prev) => prev - 1);
      setNotesMode(false);
      track("hint_used", {
        mode: dailyDate ? "daily" : "level",
        level,
        clues_left: remainingClues - 1,
      });
      setScore(Math.max(0, score - CLUE_COST_MULTIPLAYER * factor));
      setClueCell(solutionBoard[selectedCell!.row][selectedCell!.col].value);
      if (cluetimeoutRef.current) clearTimeout(cluetimeoutRef.current);

      cluetimeoutRef.current = setTimeout(() => {
        setClueCell(null);
        cluetimeoutRef.current = null;
      }, 5000);
    } else {
      setNotification({
        message: t("game.selectEmptyCell"),
        type: "warning",
      });
    }
  };

  return {
    board,
    selectedCell,
    highlightedCells,
    spin,
    clueCell,
    activeNumber,
    errorCell,
    remainingClues,
    noCluesModal,
    setNoCluesModal,
    gameCompleteModal,
    setGameCompleteModal,
    finalScore,
    streakBrokeModal,
    setStreakBrokeModal,
    handleCellPress,
    handleClickNumberPad,
    handleGoBackAndSaveCurrent,
    handleClueCount,
    completedNumbers,
    levelString,
    score,
    errors,
    factor,
    timer,
    formatTimer,
    notification,
    isNewScoreRecord,
    isNewTimeRecord,
    padShake,
    flight,
    clearFlight,
    paused,
    pauseGame,
    resumeGame,
    streak,
    streakBroken,
    notesMode,
    toggleNotesMode,
  };
};

export default useGameBoard;
