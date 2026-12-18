import {
  AnalyticsIcon,
  ColorModeIcon,
  LanguageIcon,
  SoundDisabledIcon,
  SoundEnabledIcon,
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
import { getStoredConsent, saveAnalyticsConsent } from "@/utils/analytics";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import AppText from "../shared/AppText";
import SettingsCard from "./SettingsCard";

const SettingsBlock = () => {
  const { colors, styles } = useStyles(createStyles);
  const { t, i18n } = useTranslation();
  const { vibEnabled, setVibEnabled } = useHaptic();
  const { colorMode, toggleColorMode } = useColorMode();

  const { soundEnabled, setSoundEnabled } = useLoadSound();

  const [analyticsOn, setAnalyticsOn] = useState(false);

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
