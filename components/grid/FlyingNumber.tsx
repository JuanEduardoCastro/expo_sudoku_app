import { CELL_SIZE, PAD_SIZE } from "@/constants/dimensions";
import { SHADOW } from "@/constants/shadows";
import { TColors } from "@/constants/types";
import useStyles from "@/hooks/useStyles";
import React, { useEffect } from "react";
import { StyleSheet } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import AppText from "../shared/AppText";

export const FLIGHT_MS = 380;

const START_SCALE = PAD_SIZE / CELL_SIZE;
const END_SCALE = 1.06;

type Point = { x: number; y: number };

export type FlyingNumberProps = {
  number: number;
  from: Point;
  to: Point;
  onDone: () => void;
};

const FlyingNumber = ({ number, from, to, onDone }: FlyingNumberProps) => {
  const { styles } = useStyles(createStyles);
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.set(withTiming(1, { duration: FLIGHT_MS, easing: Easing.inOut(Easing.cubic) }));
    const timeoutId = setTimeout(onDone, FLIGHT_MS);
    return () => clearTimeout(timeoutId);
  }, [progress, onDone]);

  const animatedStyle = useAnimatedStyle(() => {
    const p = progress.get();
    return {
      transform: [
        { translateX: from.x + (to.x - from.x) * p - CELL_SIZE / 2 },
        { translateY: from.y + (to.y - from.y) * p - CELL_SIZE / 2 },
        { scale: START_SCALE + (END_SCALE - START_SCALE) * p },
      ],
    };
  });

  return (
    <Animated.View style={[styles.tile, SHADOW.medium, animatedStyle]}>
      <AppText style={styles.number}>{number}</AppText>
    </Animated.View>
  );
};

export default FlyingNumber;

const createStyles = (colors: TColors) =>
  StyleSheet.create({
    tile: {
      position: "absolute",
      left: 0,
      top: 0,
      width: CELL_SIZE,
      height: CELL_SIZE,
      borderRadius: 6, // same as the selected NumberCell
      backgroundColor: colors.accentBase,
      alignItems: "center",
      justifyContent: "center",
      pointerEvents: "none", // never blocks taps on the board or pad
    },

    number: {
      fontFamily: "SpaceMonoBold",
      fontSize: Math.round(CELL_SIZE * 0.62),
      color: colors.accentLight,
    },
  });
