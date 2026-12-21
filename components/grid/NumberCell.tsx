import { CellProps } from "@/app/Game";
import { CELL_SIZE } from "@/constants/dimensions";
import { numbersPad } from "@/constants/initialGrid";
import { SHADOW } from "@/constants/shadows";
import { TColors } from "@/constants/types";
import { useColorMode } from "@/context/ColorModeContext";
import useStyles from "@/hooks/useStyles";
import React, { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import AppText from "../shared/AppText";
import { FLIGHT_MS } from "./FlyingNumber";

export type NumberCellProps = {
  cell: CellProps;
  selected?: boolean;
  sameNumber?: boolean;
  highlighted?: boolean;
  editable?: boolean;
  isError?: boolean;
  onPress: (cell: CellProps) => void;
  hideValue?: boolean;
  spinKey?: number;
  activeNumber?: number | null;
};

const AnimatedText = Animated.createAnimatedComponent(Text);
const SPIN_MS = 700;
const SPIN_SCALE = 1.25;
const GROW_MS = 150;
const NOTE_SIZE = Math.floor((CELL_SIZE - 4) / 3);

const NumberCell = ({
  cell,
  selected,
  sameNumber,
  editable,
  isError,
  highlighted,
  onPress,
  spinKey,
  hideValue,
  activeNumber,
}: NumberCellProps) => {
  const { colors, styles } = useStyles(createStyles);
  const { t } = useTranslation();
  const { colorMode } = useColorMode();
  const rotation = useSharedValue(0);
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ rotate: `${rotation.get()}deg` }, { scale: scale.get() }],
    };
  });

  const isGiven = cell.given ?? !cell.editable;
  const isPlayerNumber = cell.value !== null && !isGiven;
  const notes = cell.value === null ? (cell.notes ?? []) : [];

  useEffect(() => {
    if (!spinKey) return;

    rotation.set(
      withDelay(
        FLIGHT_MS,
        withSequence(
          withTiming(0, { duration: 0 }),
          withTiming(360, { duration: SPIN_MS, easing: Easing.inOut(Easing.cubic) }),
        ),
      ),
    );

    scale.set(
      withDelay(
        FLIGHT_MS,
        withSequence(
          withTiming(SPIN_SCALE, { duration: GROW_MS, easing: Easing.out(Easing.quad) }),
          withTiming(1, { duration: GROW_MS, easing: Easing.in(Easing.quad) }),
        ),
      ),
    );
  }, [spinKey, rotation, scale]);

  return (
    <Pressable
      accessibilityLabel={
        cell.value
          ? t(isGiven ? "cell.given" : "cell.value", {
              row: cell.row + 1,
              col: cell.col + 1,
              value: cell.value,
            })
          : notes.length > 0
            ? t("cell.notes", { row: cell.row + 1, col: cell.col + 1, notes: notes.join(", ") })
            : t("cell.empty", { row: cell.row + 1, col: cell.col + 1 })
      }
      accessibilityHint={t(cell.editable ? "cell.hint" : "cell.hintFilled")}
      accessibilityRole="button"
      accessibilityState={{ selected: selected }}
      style={[
        styles.container,
        highlighted && {
          backgroundColor: colors.accentBase + (colorMode === "dark" ? "26" : "1A"),
        },
        sameNumber && {
          backgroundColor: colors.accentBase + (colorMode === "dark" ? "59" : "4D"),
        },
        selected && {
          backgroundColor: colors.accentBase,
          borderRadius: 6,
          transform: [{ scale: 1.06 }],
          zIndex: 1,
          ...SHADOW.medium,
        },
        {
          borderRightWidth: cell.col === 2 || cell.col === 5 ? 2.8 : 1,
          borderBottomWidth: cell.row === 2 || cell.row === 5 ? 2.8 : 1,
          borderRightColor: colors.border,
          borderBottomColor: colors.border,
        },

        isError && { backgroundColor: colors.danger + 75 },
      ]}
      onPress={() => onPress(cell)}
    >
      <AnimatedText
        allowFontScaling={false}
        style={[
          styles.numberText,
          isPlayerNumber && { color: colorMode === "dark" ? colors.accentSoft : colors.accentBase },
          animatedStyle,
          selected && animatedStyle,
          selected && { color: colors.accentLight },
          hideValue && { opacity: 0 },
        ]}
      >
        {cell.value !== null && cell.value !== 0 ? cell.value : ""}
      </AnimatedText>

      {notes.length > 0 && !hideValue && (
        <View style={styles.notesGrid}>
          {numbersPad.map((number) => (
            <AppText
              key={number}
              style={[
                styles.noteText,
                number === activeNumber && {
                  color: colorMode === "dark" ? colors.accentSoft : colors.accentBase,
                },
                selected && { color: colors.accentLight },
              ]}
            >
              {notes.includes(number) ? number : ""}
            </AppText>
          ))}
        </View>
      )}
    </Pressable>
  );
};

export default NumberCell;

const createStyles = (colors: TColors) =>
  StyleSheet.create({
    container: {
      width: CELL_SIZE,
      height: CELL_SIZE,
      alignItems: "center",
      justifyContent: "center",
    },

    numberText: {
      fontFamily: "SpaceMonoBold",
      fontSize: Math.round(CELL_SIZE * 0.62),
      color: colors.text,
    },

    notesGrid: {
      ...StyleSheet.absoluteFill,
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: "center",
      alignContent: "center",
      pointerEvents: "none",
    },
    noteText: {
      width: NOTE_SIZE,
      height: NOTE_SIZE,
      lineHeight: NOTE_SIZE,
      fontSize: Math.round(NOTE_SIZE * 0.95),
      fontFamily: "SpaceMonoBold",
      textAlign: "center",
      includeFontPadding: false,
      color: colors.textMuted,
    },
  });
