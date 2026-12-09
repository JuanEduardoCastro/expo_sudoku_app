import { moderateScale, scale, verticalScale } from "@/constants/dimensions";
import { textVar } from "@/constants/textVar";
import i18n from "@/i18n";
import * as Sentry from "@sentry/react-native";
import React, { ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import AppText from "./AppText";

type Props = { children: ReactNode };
type State = { hasError: boolean; error: Error | null };

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    __DEV__ && console.error("ErrorBoundary caught an error", error, errorInfo);
    Sentry.captureException(error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <View style={styles.container}>
          <AppText style={styles.title}>{i18n.t("errorBoundary.title")}</AppText>
          <AppText style={styles.message}>{i18n.t("errorBoundary.message")}</AppText>
          <Pressable style={styles.button} onPress={() => this.setState({ hasError: false })}>
            <AppText style={styles.buttonText}>{i18n.t("errorBoundary.retry")}</AppText>
          </Pressable>
        </View>
      );
    }
    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: scale(24),
    gap: scale(16),
  },
  title: {
    ...textVar.xlargeBold,
  },
  message: {
    ...textVar.medium,
    textAlign: "center",
    color: "#666",
  },
  button: {
    backgroundColor: "#5B6AF0",
    paddingHorizontal: scale(24),
    paddingVertical: verticalScale(12),
    borderRadius: moderateScale(12),
  },
  buttonText: {
    ...textVar.baseBold,
    color: "#fff",
  },
});
