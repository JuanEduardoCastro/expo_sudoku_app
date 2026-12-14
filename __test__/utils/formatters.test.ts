import i18n from "@/i18n";
import { formatCountdown, formatDateKey, formatNumber, formatSeconds } from "@/utils/formatters";

describe("formatSeconds", () => {
  it("formats zero seconds as 00:00 m", () => {
    expect(formatSeconds(0)).toBe("00:00 m");
  });

  it("pads sigle-digit seconds", () => {
    expect(formatSeconds(5)).toBe("00:05 m");
  });

  it("formats exactly 60 seconds as 01:00 m", () => {
    expect(formatSeconds(60)).toBe("01:00 m");
  });

  it("formats exactly 90 seconds as 01:30 m", () => {
    expect(formatSeconds(90)).toBe("01:30 m");
  });

  it("formats sigle-digits minutes", () => {
    expect(formatSeconds(305)).toBe("05:05 m");
  });
});

describe("formatSeconds (hours and days)", () => {
  it("formats hours with the hour unit", () => {
    expect(formatSeconds(3600 + 5 * 60)).toBe("01:05 h");
  });

  it("formats days on a second line", () => {
    expect(formatSeconds(86400 + 2 * 3600 + 30 * 60)).toBe("01 d\n02:30 h");
  });
});

describe("formatters in Spanish", () => {
  beforeEach(async () => {
    await i18n.changeLanguage("es");
  });
  afterEach(async () => {
    await i18n.changeLanguage("en");
  });

  it("translates the minute unit", () => {
    expect(formatSeconds(90)).toBe("01:30 m");
  });

  it("uses Spanish digit grouping", () => {
    expect(formatNumber(12345)).toBe("12.345");
  });
  it("formats a date key with Spanish names", () => {
    expect(formatDateKey("2026-12-10")).toBe("jue, 10 dic");
  });
});

describe("formatNumber", () => {
  it("uses English digit grouping by default", () => {
    expect(formatNumber(12345)).toBe("12,345");
  });

  it("keeps up to 2 decimals", () => {
    expect(formatNumber(3.14159)).toBe("3.14");
  });
});

describe("formatDateKey", () => {
  it("formats a date key as a short local date", () => {
    expect(formatDateKey("2026-12-10")).toBe("Thu, Dec 10");
  });
});

describe("formatCountdown", () => {
  it("formats hours, minutes and seconds", () => {
    expect(formatCountdown((5 * 3600 + 7 * 60 + 9) * 1000)).toBe("05:07:09");
  });

  it("rounds partial seconds up and never goes below zero", () => {
    expect(formatCountdown(1)).toBe("00:00:01");
    expect(formatCountdown(-500)).toBe("00:00:00");
  });
});
