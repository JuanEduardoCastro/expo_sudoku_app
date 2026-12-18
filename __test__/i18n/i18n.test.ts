import i18n, { getDeviceLanguage } from "@/i18n";
import { loadStoredLanguage, setAppLanguage } from "@/i18n/language";

import { settingsService } from "@/store/dbServices";
import * as Localization from "expo-localization";

jest.mock("@/store/dbServices", () => ({
  settingsService: { get: jest.fn(), set: jest.fn() },
}));

const mockGet = settingsService.get as jest.Mock;
const mockSet = settingsService.set as jest.Mock;

const mockLocales = (...codes: string[]) =>
  jest
    .spyOn(Localization, "getLocales")
    .mockReturnValue(
      codes.map((languageCode) => ({ languageCode })) as unknown as ReturnType<
        typeof Localization.getLocales
      >,
    );

afterEach(async () => {
  jest.restoreAllMocks();
  jest.clearAllMocks();
  await i18n.changeLanguage("en");
});

describe("getDeviceLanguage", () => {
  it("picks the first supported language in the device order", () => {
    mockLocales("fr", "es", "en");
    expect(getDeviceLanguage()).toBe("es");
  });

  it("falls back to English when no device language is supported", () => {
    mockLocales("fr", "de");
    expect(getDeviceLanguage()).toBe("en");
  });
});

describe("language persistence", () => {
  it("setAppLanguage switches the texts and saves the choice", async () => {
    await setAppLanguage("es");

    expect(i18n.t("settings.title")).toBe("Ajustes");
    expect(mockSet).toHaveBeenCalledWith("language", "es");
  });

  it("loadStoredLanguage applies a saved language", async () => {
    mockGet.mockResolvedValue("es");
    await loadStoredLanguage();

    expect(i18n.language).toBe("es");
  });

  it("loadStoredLanguage ignores an unknown saved value", async () => {
    mockGet.mockResolvedValue("fr");
    await loadStoredLanguage();

    expect(i18n.language).toBe("en");
  });
});

describe("plurals", () => {
  it("uses singular for 1 and plural for more", () => {
    expect(i18n.t("levelBox.lockedSub", { count: 1 })).toBe("🔒 Complete 1 game to unlock");
    expect(i18n.t("levelBox.lockedSub", { count: 3 })).toBe("🔒 Complete 3 games to unlock");
  });

  it("fills several values in one text", async () => {
    const values = { count: 3, previous: "Medium", level: "Hard" };
    expect(i18n.t("home.lockedContent", values)).toBe(
      "You need to complete 3 games in Medium level to unlock Hard level.",
    );

    await i18n.changeLanguage("es");
    expect(i18n.t("home.lockedContent", { ...values, previous: "Medio", level: "Difícil" })).toBe(
      "Necesitas completar 3 partidas en el nivel Medio para desbloquear el nivel Difícil.",
    );
  });
});
