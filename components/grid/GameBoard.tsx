import { Board } from "@/app/Game";
import { SCHEMES } from "@/constants/colors";
import {
  BOARD_WIDTH,
  CELL_SIZE,
  GAME_H_PAD,
  PAD_GAP,
  PAD_SIZE,
  moderateScale,
  scale,
  verticalScale,
} from "@/constants/dimensions";
import { getLevels } from "@/constants/levels";
import { SHADOW } from "@/constants/shadows";
import { textVar } from "@/constants/textVar";
import { TColors } from "@/constants/types";
import { useColorMode } from "@/context/ColorModeContext";
import useGameBoard from "@/hooks/useGameBoard";
import useStyles from "@/hooks/useStyles";
import { formatDateKey } from "@/utils/formatters";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { LayoutChangeEvent, Pressable, StyleSheet, View } from "react-native";
import { useReducedMotion } from "react-native-reanimated";
import AppText from "../shared/AppText";
import ConfirmationModal from "../shared/ConfirmationModal";
import FlyingNumber from "./FlyingNumber";
import NumberCell from "./NumberCell";
import NumberPad from "./NumberPad";

export type GameBoardProps = {
  generatedBoard: Board;
  solution: Board;
  level: number;
  initialTimer?: number;
  initialClues?: number;
  initialTimerMultiplier?: number;
  dailyDate?: string;
};

const GameBoard = (props: GameBoardProps) => {
  const { colorMode } = useColorMode();
  const { colors, styles } = useStyles(createStyles);
  const { t } = useTranslation();
  const router = useRouter();
  const reduceMotion = useReducedMotion();

  const [boardLayout, setBoardLayout] = useState({ x: 0, y: 0 });
  const [padLayout, setPadLayout] = useState({ x: 0, y: 0, width: 0, height: 0 });

  const saveBoardLayout = (e: LayoutChangeEvent) => setBoardLayout(e.nativeEvent.layout);
  const savePadLayout = (e: LayoutChangeEvent) => setPadLayout(e.nativeEvent.layout);

  const levels = getLevels(SCHEMES);

  const levelDisplay = levels[props.level - 1] ? levels[props.level - 1].color : colors.lightgray;

  const { dailyDate } = props;

  const {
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
    clearFlight,
    flight,
    paused,
    pauseGame,
    resumeGame,
    streak,
    streakBroken,
    notesMode,
    toggleNotesMode,
  } = useGameBoard(props);

  const flying = reduceMotion ? null : flight;
  const BOARD_BORDER = 1.5;

  const flightPath = flying && {
    from: {
      x: padLayout.x + padLayout.width / 2 + (flying.number - 5) * (PAD_SIZE + PAD_GAP),
      y: padLayout.y + padLayout.height / 2,
    },
    to: {
      x: boardLayout.x + BOARD_BORDER + flying.col * CELL_SIZE + CELL_SIZE / 2,
      y: boardLayout.y + BOARD_BORDER + flying.row * CELL_SIZE + CELL_SIZE / 2,
    },
  };

  return (
    <View style={styles.container}>
      <View style={[styles.topBar, SHADOW.standard]}>
        <Pressable
          accessibilityLabel={t("game.saveAndBack")}
          accessibilityRole="button"
          onPress={handleGoBackAndSaveCurrent}
        >
          <AppText style={styles.levelBackArrow}>‹</AppText>
        </Pressable>
        <View
          style={[
            styles.levelPill,
            dailyDate
              ? { backgroundColor: colors.accentBase }
              : {
                  backgroundColor: levelDisplay + "28",
                },
            { borderColor: colors.accentSoft, borderWidth: colorMode === "light" ? 1 : 0 },
          ]}
        >
          <View
            style={[
              styles.levelPillDot,
              {
                backgroundColor: levelDisplay,
              },
            ]}
          />
          <AppText
            numberOfLines={1}
            adjustsFontSizeToFit
            style={[
              styles.levelPillText,
              {
                color: dailyDate
                  ? colors.accentLight
                  : colorMode === "light"
                    ? colors.accentBase
                    : levelDisplay,
              },
            ]}
          >
            {dailyDate ? `📅 ${t("daily.pill", { date: formatDateKey(dailyDate) })}` : levelString}
          </AppText>
        </View>
        {/* <AppText style={styles.timeLabel}>{formatTimer(timer!)}</AppText> */}
        <Pressable
          accessibilityLabel={t("game.pauseA11y", { time: formatTimer(timer!) })}
          accessibilityRole="button"
          onPress={pauseGame}
          hitSlop={8}
        >
          <AppText style={styles.timeLabel}>⏸ {formatTimer(timer!)}</AppText>
        </Pressable>
      </View>

      <View style={{ height: verticalScale(14) }} />

      <View style={[styles.scoreCard, SHADOW.standard]}>
        <View style={styles.scoreBlock}>
          <AppText style={styles.scoreCaption}>{t("game.score")}</AppText>
          <AppText style={styles.scoreNum} adjustsFontSizeToFit numberOfLines={1}>
            {score}
          </AppText>
        </View>
        <View style={styles.factorPill}>
          <AppText style={styles.factorX}>x</AppText>
          <AppText style={styles.factorNum}>{factor}</AppText>
        </View>
        <View style={styles.scoreBlock}>
          <AppText style={styles.scoreCaption}>{t("game.errors")}</AppText>
          <View style={styles.dotRow}>
            {[0, 1, 2].map((i) => (
              <View
                key={i}
                style={[
                  styles.dotError,
                  { backgroundColor: errors > i ? colors.medium : colors.border },
                ]}
              />
            ))}
          </View>
          <View style={styles.streakRow}>
            {streak > 0 && (
              <AppText
                style={[styles.streakText, streakBroken && styles.streakBroken]}
                accessibilityLabel={t(streakBroken ? "game.streakLostA11y" : "game.streakA11y", {
                  count: streak,
                })}
              >
                {`${streakBroken ? "💔" : "🔥"} ${streak}`}
              </AppText>
            )}
          </View>
        </View>
      </View>

      <View style={{ height: verticalScale(14) }} />

      <View style={[styles.boardWrap, SHADOW.standard]} onLayout={saveBoardLayout}>
        {board.map((row, rowIndex) => (
          <View
            key={rowIndex}
            style={{ flexDirection: "row", zIndex: selectedCell?.row === rowIndex ? 1 : 0 }}
          >
            {row.map((cell, colIndex) => (
              <NumberCell
                key={`${rowIndex},${colIndex}`}
                cell={cell}
                onPress={handleCellPress}
                highlighted={
                  highlightedCells.has(`${rowIndex},${colIndex}`)
                  // || (activeNumber !== null && cell.value === activeNumber)
                }
                sameNumber={activeNumber !== null && cell.value === activeNumber}
                selected={selectedCell?.row === cell.row && selectedCell?.col === cell.col}
                editable={cell.editable}
                isError={errorCell?.row === cell.row && errorCell?.col === cell.col}
                hideValue={paused || (flying?.row === rowIndex && flying?.col === colIndex)}
                spinKey={spin?.cells.has(`${rowIndex},${colIndex}`) ? spin.key : undefined}
                activeNumber={activeNumber}
              />
            ))}
          </View>
        ))}
      </View>

      <View style={{ height: verticalScale(14) }} />

      <View style={styles.bottomRow}>
        <Pressable
          accessibilityLabel={t("game.cluesA11y", { clues: remainingClues })}
          accessibilityHint={t("game.cluesHint")}
          accessibilityRole="button"
          style={styles.clueRow}
          onPress={handleClueCount}
        >
          <AppText style={styles.clueCaption}>{t("game.clues")}</AppText>
          <View style={styles.dotRow}>
            {[0, 1, 2].map((i) => (
              <View
                key={i}
                style={[
                  styles.dotError,
                  { backgroundColor: remainingClues > i ? colors.medium : colors.border },
                ]}
              />
            ))}
          </View>
        </Pressable>
        <View style={styles.notifRow}>
          {notification.message && (
            <AppText
              numberOfLines={2}
              style={[
                styles.notifText,
                { color: notification.type === "warning" ? colors.warning : colors.accept },
              ]}
            >
              {notification.message}{" "}
            </AppText>
          )}
        </View>
        <Pressable
          accessibilityLabel={t("game.notesA11y")}
          accessibilityHint={t("game.notesHint")}
          accessibilityRole="switch"
          accessibilityState={{ checked: notesMode }}
          hitSlop={8}
          onPress={toggleNotesMode}
          style={[
            styles.notesToggle,
            notesMode && { backgroundColor: colors.accentBase, borderColor: colors.accentSoft },
          ]}
        >
          <AppText style={[styles.notesText, notesMode && { color: colors.accentLight }]}>
            ✏️ {t("game.notes")}
          </AppText>
        </Pressable>
      </View>

      <View style={{ height: verticalScale(14) }} />
      <View onLayout={savePadLayout}>
        <NumberPad
          onPress={handleClickNumberPad}
          clueCell={clueCell}
          completedNumbers={completedNumbers}
          shake={padShake}
          notesMode={notesMode}
        />
      </View>
      {flying && flightPath && (
        <FlyingNumber
          key={flying.key}
          number={flying.number}
          from={flightPath.from}
          to={flightPath.to}
          onDone={clearFlight}
        />
      )}

      {
        <ConfirmationModal
          visible={noCluesModal}
          title={t("game.noCluesTitle")}
          icon={"💡"}
          content={t("game.noCluesContent")}
          content2={t("game.noCluesContent2")}
          acceptOnPress={() => setNoCluesModal(false)}
          acceptText={t("common.gotIt")}
          // future: add "watch ad" button here
        />
      }
      {
        <ConfirmationModal
          visible={gameCompleteModal}
          isFinishedModal={true}
          icon={"🎉"}
          title={t("game.completeTitle")}
          acceptOnPress={() => {
            setGameCompleteModal(false);
            router.back();
          }}
          acceptText={t("common.continue")}
          finishedData={{ score, timer, errors, isNewScoreRecord, isNewTimeRecord }}
        />
      }
      {
        <ConfirmationModal
          visible={streakBrokeModal}
          icon={"⚠️"}
          title={t("game.streakTitle")}
          content={t("game.streakContent")}
          content2={t("game.streakContent2")}
          acceptOnPress={() => setStreakBrokeModal(false)}
          acceptText={t("common.continue")}
        />
      }
      {
        <ConfirmationModal
          visible={paused}
          icon={"⏸"}
          title={t("game.pausedTitle")}
          content={t("game.pausedContent")}
          acceptOnPress={resumeGame}
          acceptText={t("game.resume")}
        />
      }
    </View>
  );
};

export default GameBoard;

const createStyles = (colors: TColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      justifyContent: "flex-start",
      padding: GAME_H_PAD,
    },
    topBar: {
      backgroundColor: colors.surface,
      flexDirection: "row",
      alignItems: "center",
      height: verticalScale(52),
      gap: scale(16),
      borderRadius: moderateScale(16),
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: 12,
      marginTop: verticalScale(16),
    },
    levelBackArrow: {
      width: scale(60),
      ...textVar.xxlarge,
      color: colors.accentBase,
      paddingLeft: scale(8),
    },
    levelPill: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 7,
      paddingHorizontal: 14,
      paddingVertical: 5,
      borderRadius: 20,
      alignSelf: "center",
    },
    levelPillDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
    },
    levelPillText: {
      ...textVar.mediumBold,
    },
    timeLabel: {
      minWidth: scale(60),
      color: colors.text,
      ...textVar.baseBold,
      letterSpacing: 1,
      textAlign: "right",
      fontVariant: ["tabular-nums"],
    },
    scoreCard: {
      backgroundColor: colors.surface,
      flexDirection: "row",
      justifyContent: "flex-start",
      borderRadius: 18,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: scale(18),
      paddingVertical: verticalScale(16),
      gap: 10,
    },
    scoreBlock: {
      flex: 1,
      alignItems: "center",
      paddingTop: verticalScale(8),
      paddingHorizontal: scale(6),
      gap: 4,
    },
    scoreCaption: {
      ...textVar.smallBold,
      letterSpacing: 1.2,
      color: colors.textMuted,
    },
    scoreNum: {
      ...textVar.xxlargeBold,
      color: colors.text,
    },
    dotRow: {
      height: verticalScale(24),
      flexDirection: "row",
      gap: 5,
      alignItems: "center",
      // marginTop: 4,
    },
    dotError: {
      width: 9,
      height: 9,
      borderRadius: 5,
    },
    streakRow: {
      height: verticalScale(18),
      justifyContent: "center",
    },
    streakText: {
      ...textVar.smallBold,
      color: colors.text,
      fontVariant: ["tabular-nums"],
    },
    streakBroken: {
      opacity: 0.45,
    },

    factorPill: {
      backgroundColor: colors.accentLight,
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderRadius: 18,
      gap: 4,
    },
    factorX: {
      ...textVar.largeBold,
      lineHeight: 38,
      color: colors.accentBase,
    },
    factorNum: {
      fontSize: moderateScale(34),
      fontWeight: "800",
      color: colors.accentBase,
    },
    boardWrap: {
      width: BOARD_WIDTH,
      backgroundColor: colors.surface,
      borderRadius: 16,
      borderWidth: 1.5,
      borderColor: colors.border,
      overflow: "hidden",
      alignSelf: "center",
    },
    bottomRow: {
      height: verticalScale(32),
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      gap: scale(10),
    },
    clueRow: {
      height: 25,
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      paddingLeft: 2,
    },
    clueCaption: {
      ...textVar.smallBold,
      color: colors.textMuted,
      letterSpacing: 1.5,
    },
    notifRow: {
      flex: 1,
      alignItems: "center",
    },
    notifText: {
      ...textVar.smallBold,
      letterSpacing: 1.5,
      textAlign: "center",
    },
    notesToggle: {
      height: 28,
      justifyContent: "center",
      paddingHorizontal: scale(10),
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
    },
    notesText: {
      ...textVar.smallBold,
      color: colors.text,
    },
  });
