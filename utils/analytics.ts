import i18n from "@/i18n";
import { settingsService } from "@/store/dbServices";
import * as Sentry from "@sentry/react-native";
import Constants from "expo-constants";
import { Mixpanel } from "mixpanel-react-native";

const EU_SERVER_URL = "https://api-eu.mixpanel.com";
const CONSENT_KEY = "analyticsConsent";

type GameMode = "level" | "daily";

export type AnalyticsEvents = {
  app_open: { total_games: number; daily_status: "none" | "in_progress" | "completed" };
  game_started: { level: number; resumed: boolean };
  game_completed: {
    level: number;
    score: number;
    time_seconds: number;
    errors: number;
    clues_used: number;
    perfect: boolean;
  };
  game_abandoned: { mode: GameMode; level: number; time_seconds: number; filled_pct: number };
  daily_started: { level: number; resumed: boolean };
  daily_completed: {
    level: number;
    score: number;
    time_seconds: number;
    errors: number;
    streak: number;
  };
  hint_used: { mode: GameMode; level: number; clues_left: number };
};

export type AnalyticsEventName = keyof AnalyticsEvents;
export type AnalyticsConsent = "granted" | "denied";

let mixpanel: Mixpanel | null = null;

export async function getStoredConsent(): Promise<AnalyticsConsent | null> {
  const value = await settingsService.get(CONSENT_KEY);
  return value === "granted" || value === "denied" ? value : null;
}

export async function initAnalytics(
  token: string | undefined = process.env.EXPO_PUBLIC_MIXPANEL_TOKEN,
): Promise<void> {
  if (!token || mixpanel) return;

  try {
    const instance = new Mixpanel(token, false);
    await instance.init(
      true,
      { app_version: Constants.nativeAppVersion ?? "unknown" },
      EU_SERVER_URL,
    );

    instance.setUseIpAddressForGeolocation(false);
    instance.setLoggingEnabled(__DEV__);
    mixpanel = instance;

    await syncConsent((await getStoredConsent()) === "granted");

    if (__DEV__) {
      console.log("[analytics] ready, distinct id:", await instance.getDistinctId());
    }
  } catch (error) {
    Sentry.captureException(error);
  }
  return;
}

export async function saveAnalyticsConsent(consent: AnalyticsConsent): Promise<void> {
  await settingsService.set(CONSENT_KEY, consent);
  await syncConsent(consent === "granted");
}

async function syncConsent(granted: boolean): Promise<void> {
  if (!mixpanel) return;
  const optedOut = await mixpanel.hasOptedOutTracking();
  if (granted && optedOut) mixpanel.optInTracking();
  if (!granted && !optedOut) mixpanel.optOutTracking();
}

export function track<E extends AnalyticsEventName>(
  event: E,
  properties: AnalyticsEvents[E],
): void {
  mixpanel?.track(event, { ...properties, language: i18n.language });
}
