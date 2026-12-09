import { SCHEMES } from "@/constants/colors";
import { verticalScale } from "@/constants/dimensions";
import { getLevels } from "@/constants/levels";
import { textVar } from "@/constants/textVar";
import { TColors } from "@/constants/types";
import useStyles from "@/hooks/useStyles";
import { useGameScoresStore } from "@/store/store_zustand";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import AppText from "../shared/AppText";
import LevelStatCard from "./LevelStatCard";

const ScoresByLevel = () => {
  const { styles } = useStyles(createStyles);
  const { t } = useTranslation();
  const { scoresByLevels } = useGameScoresStore();

  const [openLevel, setOpenLevel] = useState<number | null>(null);

  const levels = getLevels(SCHEMES);

  return (
    <View style={styles.statsSection}>
      <AppText style={styles.statsTitle}>{t("stats.byLevel")}</AppText>
      <View style={{ height: verticalScale(12) }} />

      <View style={styles.statsGrid}>
        {scoresByLevels.map((levelStats) => (
          <LevelStatCard
            key={levelStats.level}
            levelStats={levelStats}
            levelColor={levels[levelStats.level - 1].color}
            expanded={openLevel === levelStats.level}
            onPress={() => setOpenLevel(openLevel === levelStats.level ? null : levelStats.level)}
          />
        ))}
      </View>
    </View>
  );
};

export default ScoresByLevel;

const createStyles = (colors: TColors) =>
  StyleSheet.create({
    statsSection: {
      width: "100%",
    },
    statsTitle: {
      ...textVar.smallBold,
      color: colors.textMuted,
      letterSpacing: 1.5,
    },

    statsGrid: {
      gap: 4,
    },
  });
