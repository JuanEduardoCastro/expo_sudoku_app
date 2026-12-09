import { verticalScale } from "@/constants/dimensions";
import { textVar } from "@/constants/textVar";
import { TColors } from "@/constants/types";
import useStyles from "@/hooks/useStyles";
import { useGameScoresStore } from "@/store/store_zustand";
import { formatNumber, formatSeconds } from "@/utils/formatters";
import React from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import AppText from "../shared/AppText";
import GlobalStatsCard from "./GlobalStatsCard";

const GlobalScores = () => {
  const { styles } = useStyles(createStyles);
  const { t } = useTranslation();

  const { globalScores } = useGameScoresStore();

  return (
    <View style={styles.statsSection}>
      <AppText style={styles.statsTitle}>GLOBAL</AppText>
      <View style={{ height: verticalScale(12) }} />

      <View style={styles.statsGrid}>
        <GlobalStatsCard title={t("stats.totalGames")} value={globalScores.totalGames} />
        <GlobalStatsCard
          title={t("stats.maxPoints")}
          value={formatNumber(globalScores.maxPoints)}
        />
        <GlobalStatsCard title={t("stats.perfectGames")} value={globalScores.perfectGames} />
        <GlobalStatsCard title={t("stats.completeGames")} value={globalScores.completedGames} />
        <GlobalStatsCard
          title={t("stats.totalTime")}
          value={formatSeconds(globalScores.totalTimePlay)}
        />
      </View>
    </View>
  );
};

export default GlobalScores;

const createStyles = (colors: TColors) =>
  StyleSheet.create({
    statsSection: {
      width: "100%",
      // gap: 4,
    },
    statsTitle: {
      ...textVar.smallBold,
      color: colors.textMuted,
      letterSpacing: 1.5,
    },
    statsGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 10,
    },
  });
