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

/** 月を足す。行き先の月に同じ日がないときは月末にする（1月31日の1か月後は2月28日） */
export const addMonths = (dateString: DateString, months: number) => {
  const [year, month, day] = dateString.split("-").map(Number);
  // 日に0を渡すと、前の月の最後の日になる
  const lastDay = new Date(year, month + months, 0).getDate();

  return toDateString(new Date(year, month - 1 + months, Math.min(day, lastDay)));
};

/** from から to までの日数。夏時間で1日が23・25時間になる地域があるので、四捨五入する */
export const getDaysBetween = (from: DateString, to: DateString) => {
  return Math.round((parseDate(to).getTime() - parseDate(from).getTime()) / DAY_MS);
};

/** 生まれてからの月数（満）。満年齢は12で割って求める */
export const getAgeInMonths = (birthDate: DateString, today: DateString) => {
  const [birthYear, birthMonth, birthDay] = birthDate.split("-").map(Number);
  const [year, month, day] = today.split("-").map(Number);

  return (year - birthYear) * 12 + (month - birthMonth) - (day >= birthDay ? 0 : 1);
};
