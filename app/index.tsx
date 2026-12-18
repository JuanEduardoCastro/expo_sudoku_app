import DailyCard from "@/components/daily/DailyCard";
import LevelBox from "@/components/levels/LevelBox";
import AppText from "@/components/shared/AppText";
import ButtonNav from "@/components/shared/ButtonNav";
import ConfirmationModal from "@/components/shared/ConfirmationModal";
import { H_PAD, moderateScale, verticalScale } from "@/constants/dimensions";
import { getLevelSlug, LEVEL_UNLOCK_GAMES } from "@/constants/levels";
import { textVar } from "@/constants/textVar";
import { TColors } from "@/constants/types";
import useStyles from "@/hooks/useStyles";
import { savedGamesService, settingsService } from "@/store/dbServices";
import { useBoardStore, useGameScoresStore } from "@/store/store_zustand";
import { AnalyticsConsent, getStoredConsent, saveAnalyticsConsent } from "@/utils/analytics";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";

async function shouldShowOnboarding(): Promise<boolean> {
  const hasSeenOnboarding = await settingsService.get("hasSeenOnboarding");
  const gamesPlayed = useGameScoresStore.getState().globalScores.totalGames;
  return hasSeenOnboarding !== "true" && gamesPlayed === 0;
}

const Index = () => {
  const { styles } = useStyles(createStyles);
  const { t } = useTranslation();
  const levelName = (levelId: number) => t(`levels.${getLevelSlug(levelId)}.name`);
  const { hasSavedGame, savedGameLevel, setHasSavedGame, setSavedGameLevel } = useBoardStore();
  const { scoresByLevels } = useGameScoresStore();

  const [warningModal, setWarningModal] = useState(false);
  const [firstLaunchStep, setFirstLaunchStep] = useState<"consent" | "onboarding" | null>(null);
  const [pendingLevel, setPendingLevel] = useState<number | null>(null);
  const [lockedModal, setLockedModal] = useState(false);
  const [lockedLevel, setLockedLevel] = useState<number | null>(null);

  const router = useRouter();

  const savedLevelName: string = levelName(savedGameLevel ?? 0);
  const savedLevelStreak: number =
    scoresByLevels.find((score) => score.level === savedGameLevel)?.streak ?? 0;
  const lockedLevelName = levelName(lockedLevel ?? 0);
  const previousLevelName = levelName((lockedLevel ?? 0) - 1);
  const previousLevelGames =
    scoresByLevels.find((score) => score.level === (lockedLevel ?? 0) - 1)?.totalGames ?? 0;

  useEffect(() => {
    const checkFirstLaunch = async () => {
      if ((await getStoredConsent()) === null) {
        setFirstLaunchStep("consent");
      } else if (await shouldShowOnboarding()) {
        setFirstLaunchStep("onboarding");
      }
    };
    checkFirstLaunch();
  }, []);

  const handleDisabledLevelPress = (levelId: number) => {
    setPendingLevel(levelId);
    setWarningModal(true);
  };

  const handleLockedLevelPress = (levelId: number) => {
    setLockedLevel(levelId);
    setLockedModal(true);
  };

  const handleConfirmNewGame = async () => {
    await savedGamesService.delete();
    setHasSavedGame(false);
    setSavedGameLevel(null);
    setWarningModal(false);
    router.push({ pathname: "/Game", params: { level: pendingLevel } });
  };

  const handleCancelWarning = () => {
    setWarningModal(false);
    setPendingLevel(null);
  };

  const handleAcceptOnboarding = () => {
    settingsService.set("hasSeenOnboarding", "true");
    router.push("/Instructions");
    setFirstLaunchStep(null);
  };

  const handleCancelOnboarding = () => {
    settingsService.set("hasSeenOnboarding", "false");
    setFirstLaunchStep(null);
  };

  const handleConsent = async (consent: AnalyticsConsent) => {
    await saveAnalyticsConsent(consent);
    setFirstLaunchStep((await shouldShowOnboarding()) ? "onboarding" : null);
  };

  return (
    <View style={styles.container}>
      <View style={styles.titleBox}>
        <AppText style={styles.titleText}>SUDOKU</AppText>
        <AppText style={styles.titleSubtex}>{t("home.tagline")}</AppText>
      </View>
      <View style={{ height: verticalScale(28) }} />
      <DailyCard />
      <View style={{ height: verticalScale(22) }} />
      <AppText style={styles.sectionLabel}>{t("home.chooseLevel")}</AppText>
      <View style={{ height: verticalScale(12) }} />
      <LevelBox
        hasSavedGame={hasSavedGame}
        onDisabledPress={handleDisabledLevelPress}
        onLockedPress={handleLockedLevelPress}
        savedGameLevel={savedGameLevel || null}
      />

      <View style={{ height: verticalScale(42) }} />

      <View style={styles.buttonBox}>
        <ButtonNav title={t("home.stats")} onPress={() => router.push("/Stats")} />
        <ButtonNav title={t("home.instructions")} onPress={() => router.push("/Instructions")} />
        <ButtonNav title={t("home.settings")} onPress={() => router.push("/Settings")} />
      </View>
      <ConfirmationModal
        visible={warningModal}
        title={t("home.abandonTitle")}
        icon={"⚠️"}
        content={t("home.abandonContent", { level: savedLevelName })}
        content2={t("home.abandonStreak", { streak: savedLevelStreak, level: savedLevelName })}
        cancelText={t("home.keepPlaying")}
        cancelOnPress={handleCancelWarning}
        acceptText={t("home.newGame")}
        acceptOnPress={handleConfirmNewGame}
      />
      {firstLaunchStep === "consent" ? (
        <ConfirmationModal
          visible
          title={t("consent.title")}
          icon="📝"
          content={t("consent.content")}
          content2={t("consent.content2")}
          acceptText={t("consent.allow")}
          acceptOnPress={() => handleConsent("granted")}
          cancelText={t("consent.deny")}
          cancelOnPress={() => handleConsent("denied")}
        />
      ) : (
        <ConfirmationModal
          visible={firstLaunchStep === "onboarding"}
          title={t("home.welcomeTitle")}
          icon="😁"
          content={t("home.welcomeContent")}
          acceptText={t("home.showMeHow")}
          acceptOnPress={handleAcceptOnboarding}
          cancelText={t("home.letsPlay")}
          cancelOnPress={handleCancelOnboarding}
        />
      )}

      <ConfirmationModal
        visible={lockedModal}
        title={t("home.lockedTitle", { level: lockedLevelName })}
        icon={"🔒"}
        content={t("home.lockedContent", {
          count: LEVEL_UNLOCK_GAMES,
          previous: previousLevelName,
          level: lockedLevelName,
        })}
        content2={t("home.lockedProgress", { done: previousLevelGames, total: LEVEL_UNLOCK_GAMES })}
        acceptText={t("common.gotIt")}
        acceptOnPress={() => setLockedModal(false)}
      />
    </View>
  );
};

export default Index;

export const createStyles = (colors: TColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
      justifyContent: "center",
      padding: H_PAD,
      // gap: scale(12),
    },
    titleBox: {
      alignItems: "center",
      paddingTop: 28,
      gap: 6,
    },
    titleText: {
      fontSize: moderateScale(42),
      fontWeight: "700",
      letterSpacing: 10,
      color: colors.accentBase,
    },
    titleSubtex: {
      ...textVar.medium,
      letterSpacing: 0.3,
      color: colors.textMuted,
    },
    sectionLabel: {
      ...textVar.smallBold,
      letterSpacing: 1.5,
      marginHorizontal: 10,
      color: colors.textMuted,
    },
    buttonBox: {
      flexDirection: "row",
      gap: 8,
      marginHorizontal: 8,
      marginBottom: moderateScale(24),
    },
  });
