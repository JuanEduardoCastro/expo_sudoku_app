import GameBoard from "@/components/grid/GameBoard";
import GradientBackground from "@/components/shared/GradientBackground";
import Loading from "@/components/shared/Loading";
import { isLevelLocked } from "@/constants/levels";
import { TColors } from "@/constants/types";
import useLevel from "@/hooks/useLevel";
import useStyles from "@/hooks/useStyles";
import { dailyService, savedGamesService } from "@/store/dbServices";
import { useBoardStore, useGameScoresStore } from "@/store/store_zustand";
import { track } from "@/utils/analytics";
import { getDailyLevel, getDailyRandom, getDateKey } from "@/utils/daily";
import { generatesBoard } from "@/utils/gameLogic";
import { Redirect, useLocalSearchParams } from "expo-router";
import React, { ReactNode, useEffect, useState } from "react";
import { Platform, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export type CellProps = {
  row: number;
  col: number;
  value: number | null;
  editable: boolean;
  given?: boolean;
  notes?: number[];
};

export type Board = CellProps[][];

const GameShell = ({ children }: { children: ReactNode }) => {
  const { styles } = useStyles(createStyles);

  return (
    <GradientBackground style={styles.background}>
      <SafeAreaView style={styles.container}>
        <View style={styles.gridContainer}>{children}</View>
      </SafeAreaView>
    </GradientBackground>
  );
};

const Game = () => {
  const { level, resume, daily } = useLocalSearchParams<{
    level?: string;
    resume?: string;
    daily?: string;
  }>();

  const scoresByLevels = useGameScoresStore((state) => state.scoresByLevels);

  if (daily !== undefined) {
    return daily === getDateKey() ? <DailyGame date={daily} /> : <Redirect href="/Daily" />;
  }

  if (!resume && isLevelLocked(Number(level), scoresByLevels)) {
    return <Redirect href="/" />;
  }

  return <LevelGame />;
};

export default Game;

const DailyGame = ({ date }: { date: string }) => {
  const { setLevel, setScore, setErrors, resetBoard } = useBoardStore();
  const level = getDailyLevel(date);
  const { difficulty } = useLevel(level);

  const [game, setGame] = useState<{
    board: Board;
    solution: Board;
    timer: number;
    clues?: number;
  } | null>(null);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      const row = await dailyService.get(date);
      if (cancelled) return;

      if (row?.status === "completed") {
        setCompleted(true);
        return;
      }

      resetBoard();
      setLevel(level);

      if (row?.boardState && row.solutionState) {
        setScore(row.score);
        setErrors(row.errorCount);
        setGame({
          board: JSON.parse(row.boardState),
          solution: JSON.parse(row.solutionState),
          timer: row.timeSeconds,
          clues: row.remainingClues,
        });
        track("daily_started", { level, resumed: true });
      } else {
        const { board, solution } = generatesBoard(difficulty, getDailyRandom(date));
        setGame({ board, solution, timer: 0 });
        track("daily_started", { level, resumed: false });
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [date, level, difficulty, resetBoard, setLevel, setScore, setErrors]);

  if (completed) return <Redirect href="/Daily" />;
  if (!game) return <Loading />;

  return (
    <GameShell>
      <GameBoard
        generatedBoard={game.board}
        solution={game.solution}
        level={level}
        initialTimer={game.timer}
        initialClues={game.clues}
        dailyDate={date}
      />
    </GameShell>
  );
};

const LevelGame = () => {
  const { level, resume } = useLocalSearchParams();
  const levelId = Number(level);
  const { difficulty } = useLevel(levelId);
  const { setLevel, setScore, setErrors, resetBoard } = useBoardStore();

  const [boardToUse, setBoardToUse] = useState<Board | null>(null);
  const [solutionToUse, setSolutionToUse] = useState<Board | null>(null);
  const [initialClues, setInitialClues] = useState<number | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [resolvedLevel, setResolvedLevel] = useState(0);
  const [initialTimer, setInitialTimer] = useState(0);
  const [board, setBoard] = useState<Board>([]);
  const [solution, setSolution] = useState<Board>([]);

  useEffect(() => {
    if (!resume) {
      resetBoard();
      setLevel(levelId);
      setTimeout(() => {
        const { board: newBoard, solution: newSolution } = generatesBoard(difficulty);
        setBoard(newBoard);
        setSolution(newSolution);
        setIsReady(true);
        track("game_started", { level: levelId, resumed: false });
      }, 0);
    }
  }, [difficulty, resume]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const loadGame = async () => {
      try {
        const game = await savedGamesService.load();
        if (game) {
          setBoardToUse(JSON.parse(game.boardState));
          setSolutionToUse(JSON.parse(game.solutionState));
          setResolvedLevel(game.level);
          setScore(game.currentScore);
          setErrors(game.currentError);
          setInitialTimer(game.elapsedTime);
          setLevel(game.level);
          setIsReady(true);
          setInitialClues(game.remainingClues);
          track("game_started", { level: game.level, resumed: true });
        } else {
          const { board: newBoard, solution: newSolution } = generatesBoard(difficulty);
          setBoard(newBoard);
          setSolution(newSolution);
          resetBoard();
          setLevel(levelId);
          track("game_started", { level: levelId, resumed: false });
        }
      } catch (error) {
        __DEV__ && console.error("Failed to load saved game:", error);
        setLevel(levelId);
      } finally {
        setIsReady(true);
      }
    };
    if (resume) loadGame();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (!isReady) return <Loading />;

  return (
    <GameShell>
      <GameBoard
        generatedBoard={boardToUse ?? board}
        solution={solutionToUse ?? solution}
        level={resolvedLevel > 0 ? resolvedLevel : levelId}
        initialTimer={initialTimer}
        initialClues={initialClues ?? undefined}
      />
    </GameShell>
  );
};

const createStyles = (colors: TColors) =>
  StyleSheet.create({
    background: {
      flex: 1,
    },
    container: {
      flex: 1,
      alignItems: "center",
      justifyContent: "flex-start",
      paddingTop: Platform.OS === "android" ? 34 : null,
      gap: 10,
    },
    gridContainer: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
    },
  });
