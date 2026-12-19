import SettingsBlock from "@/components/settings/SettingsBlock";
import AppText from "@/components/shared/AppText";
import ButtonBack from "@/components/shared/ButtonBack";
import ButtonNav from "@/components/shared/ButtonNav";
import GradientBackground from "@/components/shared/GradientBackground";
import { H_PAD, scale, verticalScale } from "@/constants/dimensions";
import { textVar } from "@/constants/textVar";
import { TColors } from "@/constants/types";
import useStyles from "@/hooks/useStyles";
import * as Sentry from "@sentry/react-native";
import Constants from "expo-constants";
import { useRouter } from "expo-router";
import React from "react";
import { useTranslation } from "react-i18next";
import { Platform, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const Settings = () => {
  const { styles } = useStyles(createStyles);
  const { t } = useTranslation();
  const router = useRouter();

  const version = Constants.nativeAppVersion ?? Constants.expoConfig?.version ?? "0.1.0(*)";
  const build = Constants.nativeBuildVersion ?? "dev";

  return (
    <GradientBackground style={{ flex: 1 }}>
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <ButtonBack onPress={() => router.back()} />
          <AppText style={styles.pageTitle}>{t("settings.title")}</AppText>
        </View>

        <View style={{ height: verticalScale(22) }} />

        <ScrollView
          alwaysBounceVertical={false}
          style={{ flex: 1, width: "100%" }}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.content}>
            <SettingsBlock />
          </View>
          {__DEV__ && (
            <ButtonNav
              title="Test Sentry error"
              onPress={() => {
                Sentry.captureException(new Error("Test error from Settings page"));
              }}
            />
          )}
        </ScrollView>
        <View style={styles.versionBox}>
          <AppText style={styles.versionText}>
            v{version} ({build})
          </AppText>
        </View>
      </SafeAreaView>
    </GradientBackground>
  );
};

export default Settings;

const createStyles = (colors: TColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      justifyContent: "flex-start",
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
      flex: 1,
      width: "100%",
      alignItems: "center",
      justifyContent: "flex-start",
      gap: scale(20),
    },
    versionBox: {
      alignItems: "center",
      paddingVertical: verticalScale(12),
    },
    versionText: {
      ...textVar.mediumBold,
      color: colors.textMuted,
      letterSpacing: 1.3,
    },
  });
