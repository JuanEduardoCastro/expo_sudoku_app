import { getLocales } from "expo-localization";
import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./locales/en";
import es from "./locales/es";

export const SUPPORTED_LANGUAGES = ["en", "es"] as const;
export type AppLanguage = (typeof SUPPORTED_LANGUAGES)[number];

export const isAppLanguage = (value: unknown): value is AppLanguage =>
  SUPPORTED_LANGUAGES.includes(value as AppLanguage);

export const getDeviceLanguage = (): AppLanguage =>
  getLocales()
    .map((locale) => locale.languageCode)
    .find(isAppLanguage) ?? "en";

// eslint-disable-next-line import/no-named-as-default-member
i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, es: { translation: es } },
  lng: getDeviceLanguage(),
  fallbackLng: "en",
  supportedLngs: [...SUPPORTED_LANGUAGES],
  interpolation: { escapeValue: false },
  initAsync: false,
});

export default i18n;
