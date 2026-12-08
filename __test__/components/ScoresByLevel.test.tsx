import ScoresByLevel from "@/components/stats/ScoresByLevel";
import { fireEvent, render } from "@testing-library/react-native";

const mockScoresByLevels = [
  { level: 1, name: "Easy", maxPoints: 1200, totalGames: 10, bestTime: 95, streak: 3 },
  { level: 2, name: "Medium", maxPoints: 900, totalGames: 4, bestTime: 210, streak: 1 },
];

jest.mock("@/store/store_zustand", () => ({
  useGameScoresStore: () => ({ scoresByLevels: mockScoresByLevels }),
}));

describe("ScoresByLevel", () => {
  it("starts with all cards collapsed", async () => {
    const { queryAllByText } = await render(<ScoresByLevel />);
    expect(queryAllByText("Best time")).toHaveLength(0);
  });

  it("closes the open card when another one is opened", async () => {
    const { getByText, queryAllByText, queryByText } = await render(<ScoresByLevel />);

    await fireEvent.press(getByText("Easy"));
    expect(getByText("01:35 m")).toBeTruthy();

    await fireEvent.press(getByText("Medium"));
    expect(queryAllByText("Best time")).toHaveLength(1);
    expect(getByText("03:30 m")).toBeTruthy();
    expect(queryByText("01:35 m")).toBeNull();
  });

  it("collapses the open card when it is pressed again", async () => {
    const { getByText, queryAllByText } = await render(<ScoresByLevel />);

    await fireEvent.press(getByText("Easy"));
    await fireEvent.press(getByText("Easy"));
    expect(queryAllByText("Best time")).toHaveLength(0);
  });
});
