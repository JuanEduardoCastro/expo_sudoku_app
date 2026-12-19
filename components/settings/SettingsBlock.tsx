import {
  AnalyticsIcon,
  ColorModeIcon,
  LanguageIcon,
  SoundDisabledIcon,
  SoundEnabledIcon,
  TrashBinIcon,
  VibDisabledIcon,
  VibEnabledIcon,
} from "@/assets/svgs";
import { scale, verticalScale } from "@/constants/dimensions";
import { TColors } from "@/constants/types";
import { useColorMode } from "@/context/ColorModeContext";
import useHaptic from "@/hooks/useHaptic";
import useLoadSound from "@/hooks/useLoadSound";
import useStyles from "@/hooks/useStyles";
import { setAppLanguage } from "@/i18n/language";
import { useBoardStore, useDailyStore, useGameScoresStore } from "@/store/store_zustand";
import { getStoredConsent, saveAnalyticsConsent } from "@/utils/analytics";
import * as Sentry from "@sentry/react-native";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import AppText from "../shared/AppText";
import ConfirmationModal from "../shared/ConfirmationModal";
import SettingsCard from "./SettingsCard";

const SettingsBlock = () => {
  const { colors, styles } = useStyles(createStyles);
  const { t, i18n } = useTranslation();
  const { vibEnabled, setVibEnabled } = useHaptic();
  const { colorMode, toggleColorMode } = useColorMode();

  const { soundEnabled, setSoundEnabled } = useLoadSound();

  const [analyticsOn, setAnalyticsOn] = useState(false);
  const [resetStep, setResetStep] = useState<"confirm" | "done" | null>(null);

  useEffect(() => {
    getStoredConsent().then((consent) => setAnalyticsOn(consent === "granted"));
  }, []);

  const handleToggleAnalytics = () => {
    const next = !analyticsOn;
    setAnalyticsOn(next);
    saveAnalyticsConsent(next ? "granted" : "denied");
  };

  const handleToggleColorMode = () => {
    toggleColorMode();
  };

  const handleToggleVib = () => {
    setVibEnabled(!vibEnabled);
  };

  const handleToggleSound = () => {
    setSoundEnabled(!soundEnabled);
  };

  const handleToggleLanguage = () => {
    setAppLanguage(i18n.resolvedLanguage === "es" ? "en" : "es");
  };

  const handleConfirmReset = async () => {
    try {
      await useGameScoresStore.getState().resetGameScores();
      useBoardStore.getState().setHasSavedGame(false);
      useBoardStore.getState().setSavedGameLevel(null);
      await useDailyStore.getState().loadDaily();
      setResetStep("done");
    } catch (error) {
      Sentry.captureException(error);
      setResetStep("confirm");
    }
  };

  return (
    <View style={styles.statsSection}>
      <View style={{ height: verticalScale(8) }} />
      <SettingsCard
        onPress={handleToggleColorMode}
        title={t(colorMode === "light" ? "settings.darkMode" : "settings.lightMode")}
        icon={<ColorModeIcon width={22} height={22} color={colors.accentBase} />}
      />
      <SettingsCard
        onPress={handleToggleVib}
        title={t(vibEnabled ? "settings.vibrationOn" : "settings.vibrationOff")}
        icon={
          vibEnabled ? (
            <VibEnabledIcon width={22} height={22} color={colors.accentBase} />
          ) : (
            <VibDisabledIcon width={22} height={22} color={colors.accentBase} />
          )
        }
      />
      <SettingsCard
        onPress={handleToggleSound}
        title={t(soundEnabled ? "settings.soundOn" : "settings.soundOff")}
        icon={
          soundEnabled ? (
            <SoundEnabledIcon width={22} height={22} color={colors.accentBase} />
          ) : (
            <SoundDisabledIcon width={22} height={22} color={colors.accentBase} />
          )
        }
      />
      <SettingsCard
        onPress={handleToggleLanguage}
        title={t("settings.language")}
        icon={<LanguageIcon width={22} height={22} color={colors.accentBase} />}
      />
      <SettingsCard
        onPress={handleToggleAnalytics}
        title={t(analyticsOn ? "settings.analyticsOn" : "settings.analyticsOff")}
        icon={
          <AppText style={{ fontSize: 20 }}>
            {<AnalyticsIcon width={22} height={22} color={colors.accentBase} />}
          </AppText>
        }
      />
      <SettingsCard
        onPress={() => setResetStep("confirm")}
        title={t("settings.resetStats")}
        icon={<TrashBinIcon width={21} height={21} color={colors.accentBase} />}
      />
      <ConfirmationModal
        visible={resetStep !== null}
        icon={resetStep === "done" ? "✅" : "⚠️ "}
        title={t(resetStep === "done" ? "settings.resetDoneTitle" : "settings.resetTitle")}
        content={t(resetStep === "done" ? "settings.resetDoneContent" : "settings.resetContent")}
        content2={resetStep === "done" ? undefined : t("settings.resetContent2")}
        cancelText={resetStep === "done" ? null : t("common.cancel")}
        cancelOnPress={() => setResetStep(null)}
        acceptText={t(resetStep === "done" ? "common.gotIt" : "settings.resetConfirm")}
        acceptOnPress={resetStep === "done" ? () => setResetStep(null) : handleConfirmReset}
      />
    </View>
  );
};

export default SettingsBlock;

const createStyles = (colors: TColors) =>
  StyleSheet.create({
    statsSection: {
      width: "100%",
      gap: scale(16),
    },
  });
