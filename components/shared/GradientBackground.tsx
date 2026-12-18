import { TColors } from "@/constants/types";
import useStyles from "@/hooks/useStyles";
import React from "react";
import { StyleSheet, View, ViewProps } from "react-native";

type GradientBackgroundProps = ViewProps & {
  gradient?: string;
};

const GradientBackground = ({ gradient, style, children, ...props }: GradientBackgroundProps) => {
  const { styles } = useStyles(createStyles);

  return (
    <View style={[styles.background, gradient ? { backgroundImage: gradient } : null, style]}>
      {children}
    </View>
  );
};

export default GradientBackground;

const createStyles = (colors: TColors) =>
  StyleSheet.create({
    background: {
      backgroundColor: colors.background,
      backgroundImage: colors.backgroundGradient,
    },
  });
