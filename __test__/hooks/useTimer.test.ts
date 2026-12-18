import useTimer from "@/hooks/useTimer";
import { act, renderHook } from "@testing-library/react-native";

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

describe("useTimer", () => {
  it("starts with timer at 0 and not running", async () => {
    const { result } = await renderHook(() => useTimer());

    expect(result.current.timer).toBe(0);
    expect(result.current.timerRunning).toBe(false);
  });

  it("does not increment when timerRunning is false", async () => {
    const { result } = await renderHook(() => useTimer());

    await act(() => {
      jest.advanceTimersByTime(3000);
    });

    expect(result.current.timer).toBe(0);
  });

  it("increments when timerRunning is true", async () => {
    const { result } = await renderHook(() => useTimer());

    await act(() => {
      result.current.setTimerRunning(true);
    });

    await act(() => {
      jest.advanceTimersByTime(3000);
    });

    expect(result.current.timer).toBe(3);
  });

  it("stops incrementing when timerRunning is set back to false", async () => {
    const { result } = await renderHook(() => useTimer());

    await act(() => {
      result.current.setTimerRunning(true);
    });

    await act(() => {
      jest.advanceTimersByTime(2000);
    });

    await act(() => {
      result.current.setTimerRunning(false);
    });

    await act(() => {
      jest.advanceTimersByTime(3000);
    });

    expect(result.current.timer).toBe(2);
  });

  it("increments timerMultiply after every 30 seconds", async () => {
    const { result } = await renderHook(() => useTimer());

    await act(() => {
      result.current.setTimerRunning(true);
    });

    await act(() => {
      jest.advanceTimersByTime(30000);
    });

    expect(result.current.timerMultiply).toBe(1);

    await act(() => {
      jest.advanceTimersByTime(30000);
    });

    expect(result.current.timerMultiply).toBe(2);
  });

  it("starts from the initial value (resumed game)", async () => {
    const { result } = await renderHook(() => useTimer(95));

    expect(result.current.timer).toBe(95);
    expect(result.current.timerMultiply).toBe(3);
  });
});

describe("formatTimer", () => {
  it("formats 0 as 00:00", async () => {
    const { result } = await renderHook(() => useTimer());

    expect(result.current.formatTimer(0)).toBe("00:00");
  });

  it("pads single digit seconds", async () => {
    const { result } = await renderHook(() => useTimer());

    expect(result.current.formatTimer(5)).toBe("00:05");
  });

  it("formats 65 seconds as 01:05", async () => {
    const { result } = await renderHook(() => useTimer());

    expect(result.current.formatTimer(65)).toBe("01:05");
  });

  it("formats 3599 as 59:59", async () => {
    const { result } = await renderHook(() => useTimer());

    expect(result.current.formatTimer(3599)).toBe("59:59");
  });

  it("switches to HH:MM:SS from one hour", async () => {
    const { result } = await renderHook(() => useTimer());

    expect(result.current.formatTimer(3600)).toBe("01:00:00");
    expect(result.current.formatTimer(10585)).toBe("02:56:25");
  });
});
