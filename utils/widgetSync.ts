import i18n from "@/i18n";
import DailyWidget from "@/modules/daily-widget";
import { useDailyStore } from "@/store/store_zustand";
import * as Sentry from "@sentry/react-native";
import { getWidgetData } from "./widget";

let lastJson: string | null = null;
let stopSync: (() => void) | null = null;

const syncWidget = async () => {
  if (!DailyWidget) return;

  try {
    const { todayKey, today, summary } = useDailyStore.getState();
    const json = JSON.stringify(
      getWidgetData({ todayKey, today, currentStreak: summary.currentStreak }),
    );
    if (json === lastJson) return;
    lastJson = json;
    await DailyWidget.setData(json);
  } catch (error) {
    lastJson = null;
    Sentry.captureException(error);
  }
};

export const startWidgetSync = async () => {
  stopSync?.();
  lastJson = null;

  const unsubscribe = useDailyStore.subscribe(syncWidget);
  i18n.on("languageChanged", syncWidget);
  stopSync = () => {
    unsubscribe();
    i18n.off("languageChanged", syncWidget);
  };

  await syncWidget();
};
