import { type DateString, parseDate } from "./date";

/** "08:00" を、今日のその時刻にする */
export const parseTime = (time: string) => {
  const [hours, minutes] = time.split(":").map(Number);
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);

  return date;
};

/** その日の "08:00" にあたる日時 */
export const toDateTime = (dateString: DateString, time: string) => {
  const [hours, minutes] = time.split(":").map(Number);
  const date = parseDate(dateString);
  date.setHours(hours, minutes);

  return date;
};

/** 時刻だけを "08:00" の形にする。データベースの time と同じ形 */
export const toTimeString = (date: Date) => {
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
};

/** データベースの日時（例：2026-12-30T08:12:34.567891+00:00）を Date にする。Date で使えるのはミリ秒までなので、残りの桁は捨てる */
export const parseTimestamp = (timestamp: string) => {
  return new Date(timestamp.replace(/(\.\d{3})\d+/, "$1"));
};

/** 一番新しい日時。1つもなければ null */
export const getLatestDate = (dates: readonly Date[]) => {
  return dates.length === 0 ? null : new Date(Math.max(...dates.map(Number)));
};
