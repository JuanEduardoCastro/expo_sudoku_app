import { CellProps } from "@/app/Game";
import NumberCell from "@/components/grid/NumberCell";
import i18n from "@/i18n";
import { act, fireEvent, render } from "@testing-library/react-native";
import { withDelay } from "react-native-reanimated";

const makeCell = (overrides: Partial<CellProps> = {}): CellProps => ({
  row: 0,
  col: 0,
  value: null,
  editable: true,
  ...overrides,
});

describe("NumberCell", () => {
  it("renders the cell value when it has one", async () => {
    const { getByText } = await render(
      <NumberCell cell={makeCell({ value: 7 })} onPress={jest.fn()} />,
    );

    expect(getByText("7")).toBeTruthy();
  });

  it("renders empty when value is null", async () => {
    const { queryByText } = await render(
      <NumberCell cell={makeCell({ value: null })} onPress={jest.fn()} />,
    );

    for (let i = 1; i <= 9; i++) {
      expect(queryByText(String(i))).toBeNull();
    }
  });

  it("calls onPress with the correct cell when pressed", async () => {
    const mockOnPress = jest.fn();
    const cell = makeCell({ row: 3, col: 4, value: 2 });
    const { getByText } = await render(<NumberCell cell={cell} onPress={mockOnPress} />);

    await fireEvent.press(getByText("2"));

    expect(mockOnPress).toHaveBeenCalledWith(cell);
  });

  it("labels a puzzle number as given", async () => {
    const cell = makeCell({ value: 7, editable: false, given: true });
    const { getByLabelText } = await render(<NumberCell cell={cell} onPress={jest.fn()} />);

    expect(getByLabelText("Row 1, column 1 value 7, given")).toBeTruthy();
  });

  it("does not label a player-placed number as given", async () => {
    const cell = makeCell({ value: 5, editable: false, given: false });
    const { getByLabelText } = await render(<NumberCell cell={cell} onPress={jest.fn()} />);

    expect(getByLabelText("Row 1, column 1 value 5")).toBeTruthy();
  });

  it("falls back to editable when an old saved cell has no given field", async () => {
    const cell = makeCell({ value: 3, editable: false });
    const { getByLabelText } = await render(<NumberCell cell={cell} onPress={jest.fn()} />);

    expect(getByLabelText("Row 1, column 1 value 3, given")).toBeTruthy();
  });

  it("keeps the accessibility label while the value is hidden", async () => {
    const cell = makeCell({ value: 5, editable: false, given: false });
    const { getByLabelText } = await render(
      <NumberCell cell={cell} onPress={jest.fn()} hideValue />,
    );

    expect(getByLabelText("Row 1, column 1 value 5")).toBeTruthy();
  });

  it("starts the spin only when it gets a spinKey", async () => {
    jest.mocked(withDelay).mockClear();
    const cell = makeCell({ value: 4, editable: false });

    const { rerender } = await render(<NumberCell cell={cell} onPress={jest.fn()} />);
    expect(withDelay).not.toHaveBeenCalled();

    await rerender(<NumberCell cell={cell} onPress={jest.fn()} spinKey={1} />);
    // rotation + scale
    expect(withDelay).toHaveBeenCalledTimes(2);
  });

  it("reads the label in the current language", async () => {
    await act(async () => {
      await i18n.changeLanguage("es");
    });
    const cell = makeCell({ value: 7, editable: false, given: true });
    const { getByLabelText } = await render(<NumberCell cell={cell} onPress={jest.fn()} />);

    expect(getByLabelText("Fila 1, columna 1, valor 7, número inicial")).toBeTruthy();

    await act(async () => {
      await i18n.changeLanguage("en");
    });
  });

  it("tells screen readers an empty cell can be selected", async () => {
    const { getByHintText } = await render(
      <NumberCell cell={makeCell({ value: null, editable: true })} onPress={jest.fn()} />,
    );

    expect(getByHintText(i18n.t("cell.hint"))).toBeTruthy();
  });

  it("tells screen readers a filled cell highlights its number", async () => {
    const { getByHintText, queryByHintText } = await render(
      <NumberCell
        cell={makeCell({ value: 6, editable: false, given: true })}
        onPress={jest.fn()}
      />,
    );

    expect(getByHintText(i18n.t("cell.hintFilled"))).toBeTruthy();
    expect(queryByHintText(i18n.t("cell.hint"))).toBeNull();
  });
});

describe("NumberCell — notes", () => {
  it("shows the notes and reads them in the label", async () => {
    const { getByText, queryByText, getByLabelText } = await render(
      <NumberCell cell={makeCell({ notes: [2, 7] })} onPress={jest.fn()} />,
    );

    expect(getByText("2")).toBeTruthy();
    expect(getByText("7")).toBeTruthy();
    expect(queryByText("5")).toBeNull();
    expect(getByLabelText("Row 1, column 1, empty, notes 2, 7")).toBeTruthy();
  });

  it("hides the notes while paused", async () => {
    const { queryByText } = await render(
      <NumberCell cell={makeCell({ notes: [2] })} hideValue onPress={jest.fn()} />,
    );

    expect(queryByText("2")).toBeNull();
  });

  it("shows only the value on a filled cell", async () => {
    const { getByText, queryByText } = await render(
      <NumberCell cell={makeCell({ value: 4, notes: [2] })} onPress={jest.fn()} />,
    );

    expect(getByText("4")).toBeTruthy();
    expect(queryByText("2")).toBeNull();
  });
});
