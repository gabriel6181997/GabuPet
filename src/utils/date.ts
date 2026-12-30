/** 時刻を持たない日付（例：2026-12-30）。データベースの date と同じ形 */
export type DateString = `${number}-${number}-${number}`;

const DAY_MS = 24 * 60 * 60 * 1000;

/** new Date("2026-12-30") は世界標準時の0時になり、地域によって前の日にずれるので、分けて渡す */
export const parseDate = (dateString: DateString) => {
  const [year, month, day] = dateString.split("-").map(Number);

  return new Date(year, month - 1, day);
};

export const toDateString = (date: Date) => {
  const year = String(date.getFullYear()).padStart(4, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}` as DateString;
};

export const addDays = (dateString: DateString, days: number) => {
  const date = parseDate(dateString);
  date.setDate(date.getDate() + days);

  return toDateString(date);
};

/** from から to までの日数。夏時間で1日が23・25時間になる地域があるので、四捨五入する */
export const getDaysBetween = (from: DateString, to: DateString) => {
  return Math.round((parseDate(to).getTime() - parseDate(from).getTime()) / DAY_MS);
};

/** 満年齢 */
export const getAge = (birthDate: DateString, today: DateString) => {
  const [birthYear] = birthDate.split("-").map(Number);
  const [year] = today.split("-").map(Number);
  const hasHadBirthday = today.slice(5) >= birthDate.slice(5);

  return year - birthYear - (hasHadBirthday ? 0 : 1);
};
