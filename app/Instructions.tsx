import AppText from "@/components/shared/AppText";
import ButtonBack from "@/components/shared/ButtonBack";
import { H_PAD, scale, verticalScale } from "@/constants/dimensions";
import { textVar } from "@/constants/textVar";
import { TColors } from "@/constants/types";
import useStyles from "@/hooks/useStyles";
import { useRouter } from "expo-router";
import React from "react";
import { useTranslation } from "react-i18next";
import { Platform, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const Instructions = () => {
  const { styles } = useStyles(createStyles);
  const { t } = useTranslation();
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <ButtonBack onPress={() => router.back()} />
        <AppText style={styles.pageTitle}>{t("instructions.title")}</AppText>
      </View>

      <View style={{ height: verticalScale(42) }} />

      <ScrollView
        alwaysBounceVertical={false}
        style={{ flex: 1, width: "100%" }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          <AppText style={styles.ruleText}>{t("instructions.goal")}</AppText>
          <AppText style={styles.ruleText}>{t("instructions.highlight")}</AppText>
          <AppText style={styles.ruleText}>{t("instructions.pad")}</AppText>
          <AppText style={styles.ruleText}>{t("instructions.clue")}</AppText>
          <AppText style={styles.ruleText}>{t("instructions.notes")}</AppText>
          <AppText style={styles.ruleText}>{t("instructions.pause")}</AppText>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default Instructions;

const createStyles = (colors: TColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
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
      paddingHorizontal: scale(16),
      gap: scale(20),
      paddingBottom: verticalScale(24),
    },
    title: {
      fontSize: 28,
      fontWeight: "bold",
      color: colors.text,
      marginBottom: 16,
      textAlign: "center",
    },
    ruleText: {
      ...textVar.largeLight,
      lineHeight: 26,
      letterSpacing: 1.2,
      color: colors.text,
      // textAlign: "justify",
    },
  });
