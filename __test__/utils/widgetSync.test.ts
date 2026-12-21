import i18n from "@/i18n";
import DailyWidget from "@/modules/daily-widget";
import { useDailyStore } from "@/store/store_zustand";
import { startWidgetSync } from "@/utils/widgetSync";
import * as Sentry from "@sentry/react-native";

jest.mock("@/modules/daily-widget", () => ({
  __esModule: true,
  default: { setData: jest.fn() },
}));
jest.mock("@/store/dbServices", () => ({ __esModule: true }));
jest.mock("@sentry/react-native", () => ({ __esModule: true, captureException: jest.fn() }));

const setData = jest.mocked(DailyWidget!.setData);
const lastData = () => JSON.parse(setData.mock.lastCall![0]);
const flush = () => new Promise<void>((resolve) => setImmediate(() => resolve()));

const summary = { currentStreak: 2, bestStreak: 5, totalCompleted: 9, bestTime: 300 };

beforeEach(async () => {
  setData.mockResolvedValue(undefined);
  useDailyStore.setState({ todayKey: "2026-12-21", today: null, summary });
  await startWidgetSync();
});

afterEach(async () => {
  await i18n.changeLanguage("en");
  jest.clearAllMocks();
});

describe("startWidgetSync", () => {
  it("writes the current state on start", () => {
    expect(lastData()).toMatchObject({ date: "2026-12-21", status: "not_started", streak: 2 });
  });

  it("writes again when the daily state changes", async () => {
    setData.mockClear();
    useDailyStore.setState({ summary: { ...summary, currentStreak: 3 } });
    await flush();

    expect(setData).toHaveBeenCalledTimes(1);
    expect(lastData().streak).toBe(3);
  });

  it("does not write when nothing changed", async () => {
    setData.mockClear();
    useDailyStore.setState({ summary: { ...summary } });
    await flush();

    expect(setData).not.toHaveBeenCalled();
  });

  it("writes again in the new language", async () => {
    setData.mockClear();
    await i18n.changeLanguage("es");
    await flush();

    expect(setData).toHaveBeenCalledTimes(1);
    expect(lastData().labels.title).toBe("Desafío diario");
  });

  it("reports a native error and retries on the next change", async () => {
    setData.mockClear();
    setData.mockRejectedValueOnce(new Error("native"));
    useDailyStore.setState({ todayKey: "2026-12-22" });
    await flush();
    expect(Sentry.captureException).toHaveBeenCalledTimes(1);

    useDailyStore.setState({ todayKey: "2026-12-22" });
    await flush();
    expect(setData).toHaveBeenCalledTimes(2);
  });
});
