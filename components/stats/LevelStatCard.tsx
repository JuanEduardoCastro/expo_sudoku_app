import { moderateScale, scale, verticalScale } from "@/constants/dimensions";
import { getLevelSlug } from "@/constants/levels";
import { textVar } from "@/constants/textVar";
import { TColors } from "@/constants/types";
import useStyles from "@/hooks/useStyles";
import { formatNumber, formatSeconds } from "@/utils/formatters";
import React from "react";
import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, { FadeIn, FadeOut, LinearTransition } from "react-native-reanimated";
import AppText from "../shared/AppText";

type LevelStatsProps = {
  levelStats: {
    bestTime?: number;
    avgTime?: number;
    level?: number;
    maxPoints?: number;
    name?: string;
    streak?: number;
    totalGames?: number;
  };
  levelColor: string;
  expanded: boolean;
  onPress: () => void;
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const LevelStatCard = ({ levelStats, levelColor, expanded, onPress }: LevelStatsProps) => {
  const { styles } = useStyles(createStyles);
  const { t } = useTranslation();

  const notStarted = levelStats.totalGames === 0 || levelStats.totalGames === undefined;

  return (
    <AnimatedPressable
      style={[styles.levelStatCard]}
      onPress={onPress}
      layout={LinearTransition.duration(300)}
    >
      <View style={[styles.levelStatBar, { backgroundColor: levelColor }]} />
      <View style={styles.levelStatBody}>
        <View style={styles.resumeStatBody}>
          <View
            style={{
              justifyContent: "flex-start",
              alignItems: "flex-start",
              paddingVertical: verticalScale(4),
              gap: 6,
            }}
          >
            <AppText style={styles.levelStatName}>
              {t(`levels.${getLevelSlug(levelStats.level ?? 0)}.name`)}
            </AppText>
            {!expanded && (
              <Animated.View
                style={styles.levelStatData}
                entering={FadeIn.duration(200).delay(100)}
                exiting={FadeOut.duration(120)}
              >
                {notStarted ? (
                  <AppText style={styles.levelStatMeta}>{t("stats.notStarted")}</AppText>
                ) : (
                  <>
                    <AppText style={styles.levelStatMeta}>
                      {t("stats.best", { points: formatNumber(levelStats.maxPoints ?? 0) })}
                    </AppText>
                    <AppText style={styles.levelStatMeta}>-</AppText>
                    <AppText style={styles.levelStatMeta}>
                      {t("stats.gameCount", { count: levelStats.totalGames ?? 0 })}
                    </AppText>
                  </>
                )}
              </Animated.View>
            )}
          </View>
          <View style={styles.expandArrowBlock}>
            <Animated.View
              style={{
                transform: [{ rotate: expanded ? "90deg" : "-90deg" }],
                transitionProperty: "transform",
                transitionDuration: "300ms",
              }}
            >
              <AppText style={[styles.expandArrow]}>‹</AppText>
            </Animated.View>
          </View>
        </View>
        {expanded && (
          <Animated.View
            style={styles.expandContainer}
            entering={FadeIn.duration(200).delay(100)}
            exiting={FadeOut.duration(120)}
          >
            <View style={styles.expandBody}>
              {notStarted ? (
                <AppText style={styles.levelStatMeta}>{t("stats.playToSee")}</AppText>
              ) : (
                <View style={styles.expandGrid}>
                  <View style={styles.expandRow}>
                    <View style={styles.expandTile}>
                      <AppText
                        style={styles.expandTileValue}
                        numberOfLines={1}
                        adjustsFontSizeToFit
                      >
                        {levelStats.bestTime ? formatSeconds(levelStats.bestTime) : "--"}
                      </AppText>
                      <AppText style={styles.expandTileLabel}>{t("stats.bestTime")}</AppText>
                    </View>

                    <View style={styles.expandTile}>
                      <AppText
                        style={styles.expandTileValue}
                        numberOfLines={1}
                        adjustsFontSizeToFit
                      >
                        {levelStats.avgTime ? formatSeconds(levelStats.avgTime) : "--"}
                      </AppText>
                      <AppText style={styles.expandTileLabel}>{t("stats.avgTime")}</AppText>
                    </View>
                  </View>

                  <View style={styles.expandRow}>
                    <View style={styles.expandTile}>
                      <AppText
                        style={styles.expandTileValue}
                        numberOfLines={1}
                        adjustsFontSizeToFit
                      >
                        {formatNumber(levelStats.maxPoints ?? 0)}
                      </AppText>
                      <AppText style={styles.expandTileLabel}>{t("stats.maxPoints")}</AppText>
                    </View>

                    <View style={styles.expandTile}>
                      <AppText
                        style={styles.expandTileValue}
                        numberOfLines={1}
                        adjustsFontSizeToFit
                      >
                        {levelStats.totalGames}
                      </AppText>
                      <AppText style={styles.expandTileLabel}>{t("stats.games")}</AppText>
                    </View>

                    <View style={styles.expandTile}>
                      <AppText
                        style={styles.expandTileValue}
                        numberOfLines={1}
                        adjustsFontSizeToFit
                      >
                        {levelStats.streak}
                      </AppText>
                      <AppText style={styles.expandTileLabel}>{t("stats.streak")}</AppText>
                    </View>
                  </View>
                </View>
              )}
            </View>
          </Animated.View>
        )}
      </View>
    </AnimatedPressable>
  );
};

export default LevelStatCard;

const createStyles = (colors: TColors) =>
  StyleSheet.create({
    levelStatCard: {
      flexDirection: "row",
      alignItems: "center",
      borderRadius: moderateScale(16),
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
      marginBottom: 10,
      overflow: "hidden",
    },
    levelStatBar: {
      width: 5,
      alignSelf: "stretch",
    },
    levelStatBody: {
      flex: 1,
      padding: scale(12),
      alignItems: "flex-start",
      gap: 6,
    },
    resumeStatBody: {
      flexDirection: "row",
      width: "100%",
      alignItems: "center",
      justifyContent: "space-between",
    },
    levelStatName: {
      ...textVar.xlargeBold,
      color: colors.text,
    },
    levelStatData: {
      flexDirection: "row",
      height: verticalScale(16),
      gap: 8,
    },
    levelStatMeta: {
      ...textVar.medium,
      color: colors.textMuted,
    },
    expandArrowBlock: {
      paddingRight: scale(14),
      paddingLeft: scale(8),
    },

    expandArrow: {
      ...textVar.base,
      color: colors.textMuted,
      textAlignVertical: "center",
    },

    expandContainer: {
      width: "100%",
    },
    expandBody: {
      paddingVertical: verticalScale(8),
      gap: scale(14),
    },
    expandGrid: {
      gap: 8,
    },
    expandRow: {
      flexDirection: "row",
      gap: 8,
    },
    expandTile: {
      backgroundColor: colors.surface2,
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: verticalScale(12),
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.border,
      gap: 4,
      paddingHorizontal: scale(4),
    },
    expandTileValue: {
      textAlign: "center",
      ...textVar.baseBold,
      color: colors.text,
    },
    expandTileLabel: {
      ...textVar.smallLight,
      letterSpacing: 0.5,
      color: colors.textMuted,
      textAlign: "center",
    },
  });
