import AppText from "@/components/shared/AppText";
import ButtonBack from "@/components/shared/ButtonBack";
import ButtonNav from "@/components/shared/ButtonNav";
import GradientBackground from "@/components/shared/GradientBackground";
import { H_PAD, scale, verticalScale } from "@/constants/dimensions";
import { textVar } from "@/constants/textVar";
import { TColors } from "@/constants/types";
import useLevel from "@/hooks/useLevel";
import useStyles from "@/hooks/useStyles";
import { useDailyStore } from "@/store/store_zustand";
import { getDailyLevel, getDateKey, getMsUntilTomorrow } from "@/utils/daily";
import { formatCountdown, formatDateKey, formatNumber, formatSeconds } from "@/utils/formatters";
import { useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Platform, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const Daily = () => {
  const { styles } = useStyles(createStyles);
  const { t } = useTranslation();
  const router = useRouter();
  const { todayKey, today, summary, loadDaily } = useDailyStore();
  const { levelString } = useLevel(getDailyLevel(todayKey));

  useFocusEffect(
    useCallback(() => {
      loadDaily();
    }, [loadDaily]),
  );

  const isDone = today?.status === "completed";
  const playDaily = () => router.push(`/Game?daily=${todayKey}`);

  return (
    <GradientBackground style={{ flex: 1 }}>
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <ButtonBack onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))} />

          <AppText style={styles.pageTitle}>{t("daily.title")}</AppText>
        </View>

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.card}>
            <AppText style={styles.date}>{formatDateKey(todayKey)}</AppText>
            <AppText style={styles.muted}>{t("daily.todayLevel", { level: levelString })}</AppText>
          </View>

          <View style={styles.row}>
            <Tile
              label={`🔥 ${t("daily.currentStreak")}`}
              value={t("daily.days", {
                count: summary.currentStreak,
              })}
            />
            <Tile
              label={t("daily.bestStreak")}
              value={t("daily.days", { count: summary.bestStreak })}
            />
          </View>

          {isDone && today ? (
            <View style={styles.card}>
              <AppText style={styles.cardTitle}>{t("daily.resultTitle")}</AppText>
              <View style={styles.row}>
                <Tile label={t("finished.score")} value={formatNumber(today.score)} />
                <Tile label={t("finished.time")} value={formatSeconds(today.timeSeconds)} />
                <Tile label={t("finished.errors")} value={String(today.errorCount)} />
              </View>
              <Countdown todayKey={todayKey} onNewDay={loadDaily} />
            </View>
          ) : (
            <ButtonNav title={today ? t("common.continue") : t("daily.play")} onPress={playDaily} />
          )}

          <View style={styles.row}>
            <Tile label={t("daily.daysCompleted")} value={formatNumber(summary.totalCompleted)} />
            <Tile
              label={t("daily.bestTime")}
              value={summary.bestTime > 0 ? formatSeconds(summary.bestTime) : "—"}
            />
          </View>
        </ScrollView>
      </SafeAreaView>
    </GradientBackground>
  );
};

export default Daily;

const Tile = ({ label, value }: { label: string; value: string }) => {
  const { styles } = useStyles(createStyles);
  return (
    <View style={styles.tile}>
      <AppText style={styles.tileValue} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </AppText>
      <AppText style={styles.tileLabel}>{label}</AppText>
    </View>
  );
};

const Countdown = ({ todayKey, onNewDay }: { todayKey: string; onNewDay: () => void }) => {
  const { styles } = useStyles(createStyles);
  const { t } = useTranslation();
  const [msLeft, setMsLeft] = useState(() => getMsUntilTomorrow());

  useEffect(() => {
    const id = setInterval(() => {
      if (getDateKey() !== todayKey)
        onNewDay(); // midnight passed → new daily
      else setMsLeft(getMsUntilTomorrow());
    }, 1000);
    return () => clearInterval(id);
  }, [todayKey, onNewDay]);

  return (
    <AppText style={styles.muted}>{t("daily.nextIn", { time: formatCountdown(msLeft) })}</AppText>
  );
};

const createStyles = (colors: TColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      padding: H_PAD,
      paddingTop: Platform.OS === "android" ? 44 : null,
    },
    header: {
      width: "100%",
      height: verticalScale(46),
      flexDirection: "row",
      alignItems: "center",
      gap: scale(18),
    },
    pageTitle: {
      ...textVar.titleBold,
      color: colors.text,
    },
    content: {
      paddingVertical: verticalScale(22),
      gap: verticalScale(16),
    },
    card: {
      backgroundColor: colors.surface,
      borderRadius: scale(16),
      borderWidth: 1,
      borderColor: colors.border,
      padding: scale(16),
      alignItems: "center",
      gap: verticalScale(10),
    },
    cardTitle: {
      ...textVar.largeBold,
      color: colors.text,
    },
    date: {
      ...textVar.xxlargeBold,
      color: colors.text,
      textTransform: "capitalize", // "jue, 10 dic" → "Jue, 10 dic"
    },
    muted: {
      ...textVar.base,
      color: colors.textMuted,
    },
    row: {
      width: "100%",
      flexDirection: "row",
      gap: scale(12),
    },
    tile: {
      flex: 1,
      backgroundColor: colors.surface2,
      borderRadius: scale(12),
      paddingVertical: verticalScale(12),
      paddingHorizontal: scale(6),
      alignItems: "center",
      gap: verticalScale(4),
    },
    tileValue: {
      ...textVar.xlargeBold,
      color: colors.text,
    },
    tileLabel: {
      ...textVar.small,
      color: colors.textMuted,
      textAlign: "center",
    },
  });
