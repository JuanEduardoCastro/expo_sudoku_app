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

const renderCard = (props: { expanded?: boolean; onPress?: () => void; bestTime?: number } = {}) =>
  render(
    <LevelStatCard
      levelStats={{ ...mockStats, bestTime: props.bestTime ?? mockStats.bestTime }}
      levelColor={"#99F6E4"}
      expanded={props.expanded ?? false}
      onPress={props.onPress ?? jest.fn()}
    />,
  );

describe("LevelStatsCard", () => {
  it("renders the level name", async () => {
    const { getByText } = await renderCard();

    expect(getByText("Easy")).toBeTruthy();
  });

  it("show max points in collapsed state", async () => {
    const { getByText, queryByText } = await renderCard();

    expect(getByText("Best 1,200")).toBeTruthy();
    expect(queryByText("Best time")).toBeNull();
  });

  it("expands to show detailed stats when expanded", async () => {
    const { getByText } = await renderCard({ expanded: true });

    expect(getByText("Best time")).toBeTruthy();
    expect(getByText("Max points")).toBeTruthy();
    expect(getByText("Games")).toBeTruthy();
    expect(getByText("Streak")).toBeTruthy();
  });

  it("shows formatted bestTime when expanded", async () => {
    const { getByText } = await renderCard({ expanded: true });

    expect(getByText("01:35 m")).toBeTruthy();
  });

  it("shows -- for bestTime when it is 0", async () => {
    const { getByText } = await renderCard({ bestTime: 0, expanded: true });

    expect(getByText("--")).toBeTruthy();
  });

  it("calls onPress when pressed", async () => {
    const onPress = jest.fn();
    const { getByText } = await renderCard({ onPress });

    await fireEvent.press(getByText("Easy"));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
