import NumberPad from "@/components/grid/NumberPad";
import { fireEvent, render } from "@testing-library/react-native";
import React from "react";
import { withSequence } from "react-native-reanimated";

describe("NumberPad", () => {
  it("renders all 9 number buttons", async () => {
    const { getByText } = await render(<NumberPad onPress={jest.fn()} />);

    for (let i = 1; i <= 9; i++) {
      expect(getByText(String(i))).toBeTruthy();
    }
  });

  it("calls onPress with the correct number when a button is pressed", async () => {
    const mockOnPress = jest.fn();
    const { getByText } = await render(<NumberPad onPress={mockOnPress} />);

    await fireEvent.press(getByText("5"));

    expect(mockOnPress).toHaveBeenCalledTimes(1);
    expect(mockOnPress).toHaveBeenCalledWith(5);
  });

  it("dows NOT call onPress for a number in completedNumbers", async () => {
    const mockOnPress = jest.fn();
    const completed = new Set([3]);
    const { getByText } = await render(
      <NumberPad onPress={mockOnPress} completedNumbers={completed} />,
    );

    await fireEvent.press(getByText("3"));

    expect(mockOnPress).not.toHaveBeenCalled();
  });

  it("still calls onPress for numbers NOT in completedNumbers", async () => {
    const mockOnPress = jest.fn();
    const completed = new Set([3]);
    const { getByText } = await render(
      <NumberPad onPress={mockOnPress} completedNumbers={completed} />,
    );

    await fireEvent.press(getByText("7"));

    expect(mockOnPress).toHaveBeenCalledWith(7);
  });

  it("shakes only when a shake is passed for one of its numbers", async () => {
    jest.mocked(withSequence).mockClear();
    await render(<NumberPad onPress={jest.fn()} />);

    expect(withSequence).not.toHaveBeenCalled();
  });

  it("starts the shake animation once, for the wrong number", async () => {
    jest.mocked(withSequence).mockClear();
    await render(<NumberPad onPress={jest.fn()} shake={{ number: 4, key: 1 }} />);

    expect(withSequence).toHaveBeenCalledTimes(1);
  });

  it("removes the card and changes the hint in notes mode", async () => {
    const { getByLabelText } = await render(<NumberPad onPress={jest.fn()} notesMode />);

    const button = getByLabelText("Number 5");
    expect(button).toHaveStyle({ backgroundColor: "transparent" });
    expect(button.props.accessibilityHint).toBe("Add or remove this note");
  });
});
