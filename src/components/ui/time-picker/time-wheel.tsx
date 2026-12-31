import { DateTimePicker } from "@expo/ui/community/datetime-picker";

import { useLanguage } from "@/i18n/language-provider";
import { parseTime, toTimeString } from "@/utils/time";

import { type TimeWheelProps } from "./types";

/** 時・分を回して選ぶ（iOS） */
export const TimeWheel = (props: TimeWheelProps) => {
  const { language } = useLanguage();

  const handleValueChange = (_event: unknown, date: Date) => {
    props.onChange(toTimeString(date));
  };

  return (
    <DateTimePicker
      display="spinner"
      locale={language === "ja" ? "ja_JP" : "en_US"}
      mode="time"
      themeVariant="light"
      value={parseTime(props.value)}
      onValueChange={handleValueChange}
    />
  );
};
