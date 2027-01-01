import { type DateString, getDaysBetween, parseDate, toDateString } from "@/utils/date";

import { type Language } from "./index";

const locales = { ja: "ja-JP", en: "en-US" } as const satisfies Record<Language, string>;

const MAX_DAYS_WITHOUT_YEAR = 300;

/** 日付・時刻・数字を、言語に合った形の文字にする */
export const createFormatters = (language: Language) => {
  const locale = locales[language];
  const dateFormat = new Intl.DateTimeFormat(locale, { year: "numeric", month: "short", day: "numeric" });
  const shortDateFormat = new Intl.DateTimeFormat(locale, { month: "short", day: "numeric" });
  const timeFormat = new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit" });
  const dateTimeFormat = new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
  const shortDateTimeFormat = new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
  const monthFormat = new Intl.DateTimeFormat(locale, { month: "short" });
  const monthDayFormat = new Intl.DateTimeFormat(locale, { month: "numeric", day: "numeric" });
  const numericDateFormat = new Intl.DateTimeFormat(locale, { year: "numeric", month: "numeric", day: "numeric" });
  const yearFormat = new Intl.DateTimeFormat(locale, { year: "numeric" });
  const yearMonthFormat = new Intl.DateTimeFormat(locale, { year: "numeric", month: "numeric" });
  const numberFormat = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });

  return {
    /** 2026年12月28日／Dec 28, 2026 */
    formatDate: (date: DateString) => {
      return dateFormat.format(parseDate(date));
    },
    /** 12月28日／Dec 28 */
    formatShortDate: (date: DateString) => {
      return shortDateFormat.format(parseDate(date));
    },
    /** 今日に近い日付は年を省き（12月28日）、どの年かわかりにくいほど離れた日付には年もつける */
    formatRecentDate: (date: DateString, today: DateString) => {
      const format = Math.abs(getDaysBetween(today, date)) <= MAX_DAYS_WITHOUT_YEAR ? shortDateFormat : dateFormat;

      return format.format(parseDate(date));
    },
    /** 12月28日 8:00／Dec 28, 8:00 AM。年は formatRecentDate と同じく、離れた日付にだけつける */
    formatRecentDateTime: (dateTime: Date, today: DateString) => {
      const days = Math.abs(getDaysBetween(today, toDateString(dateTime)));

      return (days <= MAX_DAYS_WITHOUT_YEAR ? shortDateTimeFormat : dateTimeFormat).format(dateTime);
    },
    /** 12/28。グラフの目盛りなど、狭い所で使う */
    formatMonthDay: (date: DateString) => {
      return monthDayFormat.format(parseDate(date));
    },
    /** 2026/2/10／2/10/2026。大きな数字で見せる所で使う */
    formatNumericDate: (date: DateString) => {
      return numericDateFormat.format(parseDate(date));
    },
    /** 2026年／2026 */
    formatYear: (date: DateString) => {
      return yearFormat.format(parseDate(date));
    },
    /** 2026/12／12/2026。何年分も並ぶグラフの目盛りで使う */
    formatYearMonth: (date: DateString) => {
      return yearMonthFormat.format(parseDate(date));
    },
    /** 6 → 6月／Jun */
    formatMonth: (month: number) => {
      return monthFormat.format(new Date(2000, month - 1, 1));
    },
    /** "08:00" → 8:00／8:00 AM */
    formatTime: (time: string) => {
      const [hours, minutes] = time.split(":").map(Number);

      return timeFormat.format(new Date(2000, 0, 1, hours, minutes));
    },
    formatNumber: (value: number) => {
      return numberFormat.format(value);
    },
    /** 増えたら +、減ったら -、同じなら ± をつける */
    formatDiff: (value: number) => {
      // 0.1 + 0.2 のような計算のずれを、表示する桁にそろえてから比べる
      const rounded = Math.round(value * 100) / 100;

      if (rounded === 0) {
        return `±${numberFormat.format(0)}`;
      }

      return `${rounded > 0 ? "+" : "-"}${numberFormat.format(Math.abs(rounded))}`;
    },
  };
};
