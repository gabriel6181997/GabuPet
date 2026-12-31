/** "08:00" を、今日のその時刻にする */
export const parseTime = (time: string) => {
  const [hours, minutes] = time.split(":").map(Number);
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);

  return date;
};

/** 時刻だけを "08:00" の形にする。データベースの time と同じ形 */
export const toTimeString = (date: Date) => {
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
};
