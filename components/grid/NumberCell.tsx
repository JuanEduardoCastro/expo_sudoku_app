import { CellProps } from "@/app/Game";
import { CELL_SIZE } from "@/constants/dimensions";
import { SHADOW } from "@/constants/shadows";
import { TColors } from "@/constants/types";
import { useColorMode } from "@/context/ColorModeContext";
import useStyles from "@/hooks/useStyles";
import React, { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, Text } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from "react-native-reanimated";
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
};

const AnimatedText = Animated.createAnimatedComponent(Text);
const SPIN_MS = 700;
const SPIN_SCALE = 1.25;
const GROW_MS = 150;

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
          : t("cell.empty", { row: cell.row + 1, col: cell.col + 1 })
      }
      accessibilityHint={cell.editable ? t("cell.hint") : undefined}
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
          // borderWidth: 3,
          // borderColor: colors.border,
        },
        cell.col === 2 || cell.col === 5
          ? {
              borderRightWidth: 2.8,
              borderRightColor: colorMode === "dark" ? colors.border : colors.lightgray + 30,
            }
          : {
              borderRightWidth: 1,
              borderRightColor: colorMode === "dark" ? colors.border : colors.lightgray + 30,
            },
        cell.row === 2 || cell.row === 5
          ? {
              borderBottomWidth: 2.8,
              borderBottomColor: colorMode === "dark" ? colors.border : colors.lightgray + 30,
            }
          : {
              borderBottomWidth: 1,
              borderBottomColor: colorMode === "dark" ? colors.border : colors.lightgray + 30,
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
  });
