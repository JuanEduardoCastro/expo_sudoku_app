import FlyingNumber, { FLIGHT_MS } from "@/components/grid/FlyingNumber";
import { act, render } from "@testing-library/react-native";
import React from "react";

const path = { from: { x: 0, y: 500 }, to: { x: 100, y: 100 } };

describe("FlyingNumber", () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it("renders the flying number", async () => {
    const { getByText } = await render(<FlyingNumber number={7} {...path} onDone={jest.fn()} />);

    expect(getByText("7")).toBeTruthy();
  });

  it("calls onDone when the flight ends, not before", async () => {
    const onDone = jest.fn();
    await render(<FlyingNumber number={7} {...path} onDone={onDone} />);

    await act(() => jest.advanceTimersByTime(FLIGHT_MS - 1));
    expect(onDone).not.toHaveBeenCalled();

    await act(() => jest.advanceTimersByTime(1));
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it("does not call onDone after unmounting mid-flight", async () => {
    const onDone = jest.fn();
    const { unmount } = await render(<FlyingNumber number={7} {...path} onDone={onDone} />);

    await act(() => unmount());
    await act(() => jest.advanceTimersByTime(FLIGHT_MS));

    expect(onDone).not.toHaveBeenCalled();
  });
});
