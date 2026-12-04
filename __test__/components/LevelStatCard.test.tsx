import LevelStatCard from "@/components/stats/LevelStatCard";
import { fireEvent, render } from "@testing-library/react-native";

const mockStats = {
  name: "Easy",
  maxPoints: 1200,
  bestTime: 95,
  totalGames: 10,
  streak: 3,
  level: 1,
};

describe("LevelStatsCard", () => {
  it("renders the level name", async () => {
    const { getByText } = await render(<LevelStatCard levelStats={mockStats} levelColor={"#99F6E4"} />);

    expect(getByText("Easy")).toBeTruthy();
  });

  it("show max points in collapsed state", async () => {
    const { getByText } = await render(<LevelStatCard levelStats={mockStats} levelColor={"#99F6E4"} />);

    expect(getByText("Best 1,200")).toBeTruthy();
  });

  it("expands to show detailed stats when pressed", async () => {
    const { getByText, queryByText } = await render(
      <LevelStatCard levelStats={mockStats} levelColor={"#99F6E4"} />,
    );

    expect(queryByText("Best time")).toBeNull();

    await fireEvent.press(getByText("Easy"));

    expect(getByText("Best time")).toBeTruthy();
    expect(getByText("Max points")).toBeTruthy();
    expect(getByText("Games")).toBeTruthy();
    expect(getByText("Streak")).toBeTruthy();
  });

  it("shows formatted bestTime when expanded", async () => {
    const { getByText } = await render(<LevelStatCard levelStats={mockStats} levelColor={"#99F6E4"} />);

    await fireEvent.press(getByText("Easy"));

    expect(getByText("01:35 m")).toBeTruthy();
  });

  it("shows -- for bestTime when it is 0", async () => {
    const { getByText } = await render(
      <LevelStatCard levelStats={{ ...mockStats, bestTime: 0 }} levelColor={"#99F6E4"} />,
    );

    await fireEvent.press(getByText("Easy"));
    expect(getByText("--")).toBeTruthy();
  });

  it("collapses back when pressed a second time", async () => {
    const { getByText, queryByText } = await render(
      <LevelStatCard levelStats={mockStats} levelColor={"#99F6E4"} />,
    );

    await fireEvent.press(getByText("Easy"));
    await fireEvent.press(getByText("Easy"));
    expect(queryByText("Best time")).toBeNull();
  });
});
