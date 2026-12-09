import { moderateScale, scale } from "@/constants/dimensions";
import { TColors } from "@/constants/types";
import useStyles from "@/hooks/useStyles";
import React from "react";
import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet } from "react-native";
import AppText from "./AppText";

export type ButtonBackProps = {
  title?: string;
  onPress?: () => void;
};

const ButtonBack = ({ title, onPress }: ButtonBackProps) => {
  const { colors, styles } = useStyles(createStyles);
  const { t } = useTranslation();

  return (
    <Pressable
      accessibilityLabel={t("common.goBack")}
      accessibilityRole="button"
      onPress={onPress}
      style={styles.backButton}
      hitSlop={12}
    >
      <AppText style={{ color: colors.accentBase, fontSize: moderateScale(26), lineHeight: 30 }}>
        ‹
      </AppText>
    </Pressable>
  );
};

export default ButtonBack;

const createStyles = (colors: TColors) =>
  StyleSheet.create({
    backButton: {
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: scale(10),
    },
  });
