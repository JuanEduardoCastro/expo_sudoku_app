import i18n, { AppLanguage, isAppLanguage } from "@/i18n";
import { settingsService } from "@/store/dbServices";

const LANGUAGE_KEY = "language";

export const loadStoredLanguage = async () => {
  const stored = await settingsService.get(LANGUAGE_KEY);
  if (isAppLanguage(stored)) await i18n.changeLanguage(stored);
};

export const setAppLanguage = async (language: AppLanguage) => {
  await i18n.changeLanguage(language);
  await settingsService.set(LANGUAGE_KEY, language);
};
