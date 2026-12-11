import { scale } from "@/constants/dimensions";
import { SHADOW } from "@/constants/shadows";
import { TColors } from "@/constants/types";
import useHaptic from "@/hooks/useHaptic";
import useLevel from "@/hooks/useLevel";
import useStyles from "@/hooks/useStyles";
import { useDailyStore } from "@/store/store_zustand";
import { getDailyLevel } from "@/utils/daily";
import { formatDateKey } from "@/utils/formatters";
import { useFocusEffect, useRouter } from "expo-router";
import React, { useCallback } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, View } from "react-native";
import AppText from "../shared/AppText";

const DailyCard = () => {
  const { styles } = useStyles(createStyles);
  const { t } = useTranslation();
  const router = useRouter();
  const { onClickHapticHeavy } = useHaptic();
  const { todayKey, today, summary, loadDaily } = useDailyStore();
  const { levelString } = useLevel(getDailyLevel(todayKey));

  useFocusEffect(
    useCallback(() => {
      loadDaily();
    }, [loadDaily]),
  );

  const state = !today
    ? t("daily.statePlay")
    : today.status === "completed"
      ? t("daily.stateDone")
      : t("daily.stateInProgress");

  const handlePress = () => {
    onClickHapticHeavy();
    router.push("/Daily");
  };

  return (
    <Pressable
      accessibilityLabel={t("daily.a11yCard", { level: levelString, state })}
      accessibilityHint={t("daily.hintOpen")}
      accessibilityRole="button"
      onPress={handlePress}
      style={[styles.card, SHADOW.standard]}
    >
      <AppText style={styles.icon}>📅</AppText>
      <View style={{ flex: 1, gap: 2 }}>
        <AppText style={styles.title}>{t("daily.title")}</AppText>
        <AppText style={styles.sub}>
          {formatDateKey(todayKey)} · {levelString}
        </AppText>
        <AppText style={styles.state}>{state}</AppText>
      </View>
      {summary.currentStreak > 0 && (
        <AppText style={styles.streak}>🔥 {summary.currentStreak}</AppText>
      )}
    </Pressable>
  );
};

export default DailyCard;

const createStyles = (colors: TColors) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.surface,
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 14,
      paddingHorizontal: 16,
      borderRadius: 16,
      borderWidth: 1.5,
      borderColor: colors.accentBase,
      marginHorizontal: 8,
      gap: scale(14),
    },
    icon: {
      fontSize: 24,
    },
    title: {
      fontSize: 20,
      fontWeight: "bold",
      color: colors.text,
    },
    sub: {
      fontSize: 13,
      color: colors.textMuted,
      textTransform: "capitalize",
    },
    state: {
      fontSize: 13,
      fontWeight: "600",
      color: colors.accentBase,
    },
    streak: {
      fontSize: 18,
      fontWeight: "700",
      color: colors.text,
    },
  });
