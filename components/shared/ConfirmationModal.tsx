import { moderateScale, scale, verticalScale } from "@/constants/dimensions";
import { textVar } from "@/constants/textVar";
import { TColors } from "@/constants/types";
import useStyles from "@/hooks/useStyles";
import { formatSeconds } from "@/utils/formatters";
import React from "react";
import { useTranslation } from "react-i18next";
import { Modal, Pressable, StyleSheet, View } from "react-native";
import AppText from "./AppText";

type ConfirmationModalProps = {
  visible: boolean;
  title: string;
  icon?: string;
  content?: string;
  content2?: string;
  cancelText?: string | null;
  cancelOnPress?: () => void;
  acceptText?: string | null;
  acceptOnPress?: () => void;
  isFinishedModal?: boolean;
  finishedData?: {
    score: number;
    timer: number;
    errors: number;
    isNewScoreRecord: boolean;
    isNewTimeRecord: boolean;
  };
};

const ConfirmationModal = ({
  visible,
  title,
  icon,
  content,
  content2,
  cancelText = null,
  cancelOnPress,
  acceptText = "Ok",
  acceptOnPress,
  isFinishedModal = false,
  finishedData,
}: ConfirmationModalProps) => {
  const { styles } = useStyles(createStyles);
  const { t } = useTranslation();
  const hasNewRecord = !!(finishedData?.isNewScoreRecord || finishedData?.isNewTimeRecord);

  return (
    <Modal animationType="fade" transparent={true} visible={visible}>
      <View style={styles.container}>
        <View style={styles.cardContainer}>
          <View style={styles.iconWrap}>
            <AppText style={{ fontSize: 26 }}>{icon}</AppText>
          </View>

          <View style={{ height: verticalScale(16) }} />

          <AppText style={styles.modalTitle}>{title}</AppText>

          <View style={{ height: verticalScale(16) }} />
          {!isFinishedModal ? (
            <>
              <AppText style={styles.modalContent}>{content}</AppText>
              <AppText style={styles.modalContent}>{content2}</AppText>
            </>
          ) : (
            <>
              <View style={styles.statsRow}>
                <View style={styles.statBox}>
                  <AppText style={styles.statValue}>{finishedData?.score}</AppText>
                  <AppText style={styles.statLabel}>{t("finished.score")}</AppText>
                </View>
                <View style={styles.statBox}>
                  <AppText style={styles.statValue}>
                    {finishedData?.timer ? formatSeconds(finishedData?.timer) : "--"}
                  </AppText>
                  <AppText style={styles.statLabel}>{t("finished.time")}</AppText>
                </View>
                <View style={styles.statBox}>
                  <AppText style={styles.statValue}>{finishedData?.errors}</AppText>
                  <AppText style={styles.statLabel}>{t("finished.errors")}</AppText>
                </View>
              </View>
              {hasNewRecord && (
                <View style={styles.recordBadgeBox}>
                  {finishedData?.isNewScoreRecord && (
                    <AppText style={styles.recordBadge}>{t("finished.bestScore")}</AppText>
                  )}
                  {finishedData?.isNewTimeRecord && (
                    <AppText style={styles.recordBadge}>{t("finished.bestTime")}</AppText>
                  )}
                </View>
              )}
            </>
          )}

          <View style={{ height: verticalScale(16) }} />

          <View style={styles.buttonBox}>
            {cancelText && (
              <Pressable style={[styles.buttonCancel]} onPress={cancelOnPress}>
                <AppText style={styles.buttonCancelText}>{cancelText}</AppText>
              </Pressable>
            )}
            {acceptText && (
              <Pressable style={styles.buttonAccept} onPress={acceptOnPress}>
                <AppText style={styles.buttonAcceptText}>{acceptText}</AppText>
              </Pressable>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default ConfirmationModal;

const createStyles = (colors: TColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      width: "100%",
      height: "100%",
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: "rgba(0,0,0,0.7)",
    },
    cardContainer: {
      width: "90%",
      minHeight: "30%",
      alignItems: "center",
      paddingVertical: verticalScale(24),
      paddingHorizontal: scale(18),
      backgroundColor: colors.surface,
      borderRadius: moderateScale(20),
      borderWidth: 1,
      borderColor: colors.border,
    },
    iconWrap: {
      backgroundColor: colors.accentLight,
      width: 60,
      height: 60,
      borderRadius: 18,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 4,
    },
    modalTitle: {
      ...textVar.xxlargeBold,
      textAlign: "center",
      letterSpacing: 0.4,
      color: colors.text,
    },
    modalContent: {
      ...textVar.mediumLight,
      letterSpacing: 0.5,
      lineHeight: 21,
      textAlign: "center",
      color: colors.textMuted,
    },
    statsRow: {
      backgroundColor: colors.surface2,
      flexDirection: "row",
      borderRadius: 16,
      borderWidth: 1,
      overflow: "hidden",
      width: "100%",
      marginTop: 4,
      borderColor: colors.border,
    },
    statBox: {
      flex: 1,
      alignItems: "center",
      paddingVertical: 14,
      gap: 4,
    },
    statValue: {
      ...textVar.xlargeBold,
      color: colors.text,
    },
    statLabel: {
      ...textVar.small,
      letterSpacing: 0.8,
      color: colors.textMuted,
    },
    recordBadgeBox: {
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: "center",
      gap: 8,
      marginTop: verticalScale(12),
      // height: verticalScale(32),
    },
    recordBadge: {
      ...textVar.smallBold,
      color: colors.accentBase,
      backgroundColor: colors.surface2,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: moderateScale(14),
      overflow: "hidden",
      paddingHorizontal: scale(10),
      paddingVertical: verticalScale(4),
    },
    buttonBox: {
      flexDirection: "row",
      width: "100%",
      paddingHorizontal: 12,
      paddingVertical: 8,
      alignItems: "center",
      justifyContent: "center",
      gap: 10,
    },
    buttonCancel: {
      backgroundColor: colors.surface2,
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      height: verticalScale(48),
      borderRadius: moderateScale(14),
      borderWidth: 1,
      borderColor: colors.border,
    },
    buttonCancelText: {
      ...textVar.base,
      color: colors.textMuted,
    },
    buttonAccept: {
      backgroundColor: colors.accentBase,
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      height: verticalScale(48),
      borderRadius: moderateScale(14),
    },
    buttonAcceptText: {
      ...textVar.baseBold,
      color: colors.almostWhite,
    },
  });
