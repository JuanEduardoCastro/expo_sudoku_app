import SettingsBlock from "@/components/settings/SettingsBlock";
import { useBoardStore, useDailyStore, useGameScoresStore } from "@/store/store_zustand";
import { act, fireEvent, render } from "@testing-library/react-native";

jest.mock("@/assets/svgs", () => ({
  AnalyticsIcon: () => null,
  ColorModeIcon: () => null,
  LanguageIcon: () => null,
  SoundDisabledIcon: () => null,
  SoundEnabledIcon: () => null,
  VibDisabledIcon: () => null,
  VibEnabledIcon: () => null,
  TrashBinIcon: () => null,
}));

jest.mock("@/hooks/useHaptic", () => ({
  __esModule: true,
  default: () => ({ vibEnabled: true, setVibEnabled: jest.fn() }),
}));

jest.mock("@/hooks/useLoadSound", () => ({
  __esModule: true,
  default: () => ({ soundEnabled: true, setSoundEnabled: jest.fn() }),
}));
jest.mock("@/utils/analytics", () => ({
  getStoredConsent: jest.fn().mockResolvedValue(null),
  saveAnalyticsConsent: jest.fn(),
}));
jest.mock("@/i18n/language", () => ({ setAppLanguage: jest.fn() }));
jest.mock("@/store/dbServices", () => ({ __esModule: true, clearAllData: jest.fn() }));
jest.mock("@sentry/react-native", () => ({ captureException: jest.fn() }));

const resetGameScores = jest.fn().mockResolvedValue(undefined);
const loadDaily = jest.fn().mockResolvedValue(undefined);

beforeEach(() => {
  jest.clearAllMocks();
  useGameScoresStore.setState({ resetGameScores });
  useDailyStore.setState({ loadDaily });
  useBoardStore.setState({ hasSavedGame: true, savedGameLevel: 2 });
});

describe("SettingsBlock — reset statistics", () => {
  it("asks first and does nothing on cancel", async () => {
    const { getByText } = await render(<SettingsBlock />);

    await fireEvent.press(getByText("Reset statistics"));
    expect(getByText("Reset all statistics?")).toBeTruthy();

    await fireEvent.press(getByText("Cancel"));
    expect(resetGameScores).not.toHaveBeenCalled();
  });

  it("resets stats, saved game and daily, then confirms", async () => {
    const { getByText } = await render(<SettingsBlock />);

    await fireEvent.press(getByText("Reset statistics"));
    await fireEvent.press(getByText("Reset"));
    await act(async () => {}); // flush the async handler

    expect(resetGameScores).toHaveBeenCalledTimes(1);
    expect(loadDaily).toHaveBeenCalledTimes(1);
    expect(useBoardStore.getState().hasSavedGame).toBe(false);
    expect(useBoardStore.getState().savedGameLevel).toBeNull();
    expect(getByText("Statistics reset")).toBeTruthy();
  });
});
