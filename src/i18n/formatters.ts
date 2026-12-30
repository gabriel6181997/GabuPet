import { type DateString, parseDate } from "@/utils/date";

import { type Language } from "./index";

const locales = { ja: "ja-JP", en: "en-US" } as const satisfies Record<Language, string>;

/** 日付・時刻・数字を、言語に合った形の文字にする */
export const createFormatters = (language: Language) => {
  const locale = locales[language];
  const dateFormat = new Intl.DateTimeFormat(locale, { year: "numeric", month: "short", day: "numeric" });
  const shortDateFormat = new Intl.DateTimeFormat(locale, { month: "short", day: "numeric" });
  const timeFormat = new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit" });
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
