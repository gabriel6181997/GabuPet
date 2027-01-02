import { addDays, addMonths, getAgeInMonths, getDaysBetween, parseDate, toDateString } from "@/utils/date";

describe("日付の文字と Date の変換", () => {
  test("その地域の0時として読み、同じ日付に戻る", () => {
    const date = parseDate("2026-12-30");

    expect(date.getHours()).toBe(0);
    expect(toDateString(date)).toBe("2026-12-30");
  });
});

describe("addDays", () => {
  test.each([
    { from: "2026-12-31", days: 1, expected: "2027-01-01" },
    { from: "2028-02-28", days: 1, expected: "2028-02-29" },
    { from: "2027-02-28", days: 1, expected: "2027-03-01" },
    { from: "2027-01-01", days: -1, expected: "2026-12-31" },
  ] as const)("$from の $days 日後は $expected", (item) => {
    expect(addDays(item.from, item.days)).toBe(item.expected);
  });
});

describe("addMonths", () => {
  test.each([
    { from: "2027-01-31", months: 1, expected: "2027-02-28" },
    { from: "2028-01-31", months: 1, expected: "2028-02-29" },
    { from: "2026-11-30", months: 3, expected: "2027-02-28" },
    { from: "2028-02-29", months: 12, expected: "2029-02-28" },
  ] as const)("$from の $months か月後は $expected", (item) => {
    expect(addMonths(item.from, item.months)).toBe(item.expected);
  });
});

describe("getDaysBetween", () => {
  test("年をまたいでも数えられ、前の日付はマイナスになる", () => {
    expect(getDaysBetween("2026-12-30", "2027-01-02")).toBe(3);
    expect(getDaysBetween("2027-01-02", "2026-12-30")).toBe(-3);
  });
});

describe("getAgeInMonths", () => {
  test("誕生日と同じ日になるまでは、月数が増えない", () => {
    expect(getAgeInMonths("2026-01-15", "2027-01-14")).toBe(11);
    expect(getAgeInMonths("2026-01-15", "2027-01-15")).toBe(12);
  });
});
