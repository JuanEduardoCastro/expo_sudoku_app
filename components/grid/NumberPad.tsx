import { PAD_GAP, PAD_SIZE } from "@/constants/dimensions";
import { numbersPad } from "@/constants/initialGrid";
import { textVar } from "@/constants/textVar";
import { TColors } from "@/constants/types";
import { useColorMode } from "@/context/ColorModeContext";
import useStyles from "@/hooks/useStyles";
import React, { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";

import AppText from "../shared/AppText";

export type NumberPadProps = {
  onPress: (number: number) => void;
  clueCell?: number | null;
  completedNumbers?: Set<number>;
  shake?: { number: number; key: number } | null;
  notesMode?: boolean;
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const SHAKE_DISTANCE = 4;

type PadButtonProps = {
  number: number;
  onPress: (number: number) => void;
  isClue: boolean;
  isCompleted: boolean;
  shakeKey?: number;
  notesMode?: boolean;
};

const PadButton = ({
  number,
  onPress,
  isClue,
  isCompleted,
  shakeKey,
  notesMode,
}: PadButtonProps) => {
  const { colors, styles } = useStyles(createStyles);
  const { colorMode } = useColorMode();
  const { t } = useTranslation();
  const offsetX = useSharedValue(0);

  const shakeStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: offsetX.get() }],
  }));

  useEffect(() => {
    if (!shakeKey) return;
    // left → right/left 3 times → back to center (~400 ms)
    offsetX.set(
      withSequence(
        withTiming(-SHAKE_DISTANCE, { duration: 30 }),
        withRepeat(withTiming(SHAKE_DISTANCE, { duration: 60 }), 4, true),
        withTiming(0, { duration: 30 }),
      ),
    );
  }, [shakeKey, offsetX]);

  return (
    <AnimatedPressable
      disabled={isCompleted}
      accessibilityLabel={t("pad.number", { number })}
      accessibilityHint={t(isCompleted ? "pad.completed" : notesMode ? "pad.note" : "pad.place")}
      accessibilityRole="button"
      style={[
        styles.numberBox,
        notesMode && styles.numberBoxNotes,
        isCompleted && { opacity: 0.4 },
        isClue && {
          backgroundColor: colors.accentBase,
          borderColor: colors.accentSoft,
        },
        shakeStyle,
      ]}
      onPress={() => onPress(number)}
    >
      <AppText
        style={[
          styles.numberText,
          { color: colors.text },
          notesMode && styles.numberTextNotes,
          notesMode && { color: colorMode === "dark" ? colors.accentSoft : colors.accentBase },
          isClue && { color: colors.accentLight },
          isCompleted && { color: colors.cellGiven },
        ]}
      >
        {number}
      </AppText>
    </AnimatedPressable>
  );
};

const NumberPad = ({ onPress, clueCell, completedNumbers, shake, notesMode }: NumberPadProps) => {
  const { styles } = useStyles(createStyles);

  return (
    <View style={styles.container}>
      {numbersPad.map((number, index) => (
        <PadButton
          key={number}
          number={number}
          onPress={onPress}
          isClue={number === clueCell}
          isCompleted={!!completedNumbers?.has(number)}
          shakeKey={shake?.number === number ? shake.key : undefined}
          notesMode={notesMode}
        />
      ))}
    </View>
  );
};

export default NumberPad;

const createStyles = (colors: TColors) =>
  StyleSheet.create({
    container: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: PAD_GAP,
    },
    numberBox: {
      backgroundColor: colors.surface,
      width: PAD_SIZE,
      height: PAD_SIZE,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 1,
      borderRadius: 12,
      borderColor: colors.border,
    },
    numberText: {
      fontFamily: "SpaceMonoBold",
      ...textVar.xlargeBold,
    },
    numberBoxNotes: {
      backgroundColor: "transparent",
      borderColor: "transparent",
    },
    numberTextNotes: {
      fontFamily: "SpaceMonoBold",
      ...textVar.xlargeBold,
    },
  });
