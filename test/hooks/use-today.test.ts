import { act, renderHook } from "@testing-library/react-native";

import { useToday } from "@/hooks/use-today";

describe("useToday", () => {
  beforeEach(() => {
    jest.useFakeTimers({ now: new Date(2027, 0, 2, 23, 58) });
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  test("アプリを開いたまま0時を過ぎると、次の日になる", async () => {
    const { result } = await renderHook(() => {
      return useToday();
    });

    expect(result.current).toBe("2027-01-02");

    await act(() => {
      jest.advanceTimersByTime(3 * 60 * 1000);
    });

    expect(result.current).toBe("2027-01-03");
  });
});
