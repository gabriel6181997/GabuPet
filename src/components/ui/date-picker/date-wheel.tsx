import { DateTimePicker } from "@expo/ui/community/datetime-picker";

import { useLanguage } from "@/i18n/language-provider";
import { parseDate, toDateString } from "@/utils/date";

import { type DateWheelProps } from "./types";

/** 年・月・日を回して選ぶ（iOS）。何年も前の日付でも、カレンダーより早く選べる */
export const DateWheel = (props: DateWheelProps) => {
  const { language } = useLanguage();

  const handleValueChange = (_event: unknown, date: Date) => {
    props.onChange(toDateString(date));
  };

  return (
    <DateTimePicker
      display="spinner"
      locale={language === "ja" ? "ja_JP" : "en_US"}
      maximumDate={props.maximumDate && parseDate(props.maximumDate)}
      minimumDate={props.minimumDate && parseDate(props.minimumDate)}
      themeVariant="light"
      value={parseDate(props.value)}
      onValueChange={handleValueChange}
    />
  );
};
