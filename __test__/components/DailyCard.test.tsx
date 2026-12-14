import DailyCard from "@/components/daily/DailyCard";
import { fireEvent, render } from "@testing-library/react-native";

const mockPush = jest.fn();
jest.mock("expo-router", () => ({
  useRouter: () => ({ push: mockPush }),
  useFocusEffect: jest.fn(),
}));

jest.mock("@/hooks/useHaptic", () => ({
  __esModule: true,
  default: () => ({ onClickHapticHeavy: jest.fn() }),
}));

let mockDaily: {
  todayKey: string;
  today: { status: "in_progress" | "completed" } | null;
  summary: { currentStreak: number };
  loadDaily: jest.Mock;
};
jest.mock("@/store/store_zustand", () => ({
  useDailyStore: () => mockDaily,
}));

const setDaily = (today: typeof mockDaily.today, currentStreak = 0) => {
  mockDaily = { todayKey: "2026-12-10", today, summary: { currentStreak }, loadDaily: jest.fn() };
};

describe("DailyCard", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    setDaily(null);
  });

  it("shows the date, the weekday level and the not-played state", async () => {
    const { getByText } = await render(<DailyCard />);

    expect(getByText("Daily challenge")).toBeTruthy();
    expect(getByText("Thu, Dec 10 · Medium")).toBeTruthy();
    expect(getByText("Not played yet")).toBeTruthy();
  });

  it("shows the in-progress and done states", async () => {
    setDaily({ status: "in_progress" });
    const first = await render(<DailyCard />);
    expect(first.getByText("In progress")).toBeTruthy();

    setDaily({ status: "completed" });
    const second = await render(<DailyCard />);
    expect(second.getByText("Done! Come back tomorrow")).toBeTruthy();
  });

  it("shows the streak only when there is one", async () => {
    const empty = await render(<DailyCard />);
    expect(empty.queryByText(/🔥/)).toBeNull();

    setDaily(null, 4);
    const withStreak = await render(<DailyCard />);
    expect(withStreak.getByText("🔥 4")).toBeTruthy();
  });

  it("opens the Daily screen on press", async () => {
    const { getByText } = await render(<DailyCard />);

    await fireEvent.press(getByText("Daily challenge"));

    expect(mockPush).toHaveBeenCalledWith("/Daily");
  });
});
