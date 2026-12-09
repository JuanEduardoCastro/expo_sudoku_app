import { CellProps } from "@/app/Game";
import { CELL_SIZE } from "@/constants/dimensions";
import { SHADOW } from "@/constants/shadows";
import { TColors } from "@/constants/types";
import { useColorMode } from "@/context/ColorModeContext";
import useStyles from "@/hooks/useStyles";
import React, { useEffect } from "react";
import { Pressable, StyleSheet, Text } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";

export type NumberCellProps = {
  cell: CellProps;
  selected?: boolean;
  sameNumber?: boolean;
  highlighted?: boolean;
  rotatesCells?: boolean;
  editable?: boolean;
  isError?: boolean;
  onPress: (cell: CellProps) => void;
  rotate?: boolean;
  setRotate?: (rotate: boolean) => void;
  hideValue?: boolean;
};

const AnimatedText = Animated.createAnimatedComponent(Text);

const NumberCell = ({
  cell,
  selected,
  sameNumber,
  editable,
  isError,
  highlighted,
  rotatesCells,
  onPress,
  rotate,
  setRotate,
  hideValue,
}: NumberCellProps) => {
  const { colors, styles } = useStyles(createStyles);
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
    if (!rotate) return;

    scale.set(
      withSequence(
        withTiming(1.3, { duration: 100, easing: Easing.out(Easing.quad) }),
        withTiming(1, { duration: 100, easing: Easing.in(Easing.quad) }),
      ),
    );
    rotation.set(
      withRepeat(withTiming(360, { duration: 800, easing: Easing.inOut(Easing.cubic) }), 1, false),
    );

    const timeoutId = setTimeout(() => {
      rotation.set(0);
      setRotate && setRotate(false);
    }, 830);

    return () => clearTimeout(timeoutId);
  }, [rotate]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Pressable
      accessibilityLabel={
        cell.value
          ? `Row ${cell.row + 1}, column ${cell.col + 1} value ${cell.value}${isGiven ? ", given" : ""}`
          : `Row ${cell.row + 1}, column ${cell.col + 1}, empty`
      }
      accessibilityHint={cell.editable ? "Double tap to select" : undefined}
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
          rotatesCells && animatedStyle,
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
