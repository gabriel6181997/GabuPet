import { DateTimePicker } from "@expo/ui/community/datetime-picker";
import { useTranslation } from "react-i18next";
import { useCSSVariable } from "uniwind";

import { useLanguage } from "@/i18n/language-provider";
import { parseTime, toTimeString } from "@/utils/time";

import { type TimePickerProps } from "./types";

/** 時刻を選ぶ画面（Android）。端末の時計のダイアログを出す。表示している間だけ置く */
export const TimePicker = (props: TimePickerProps) => {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const primaryColor = useCSSVariable("--color-primary");

  const handleValueChange = (_event: unknown, date: Date) => {
    props.onSelect(toTimeString(date));
  };

  const handleDismiss = () => {
    props.onClose();
  };

  return (
    <DateTimePicker
      accentColor={String(primaryColor)}
      is24Hour={language === "ja"}
      mode="time"
      negativeButton={{ label: t("common.cancel") }}
      positiveButton={{ label: t("common.done") }}
      presentation="dialog"
      themeVariant="light"
      value={parseTime(props.value)}
      onDismiss={handleDismiss}
      onValueChange={handleValueChange}
    />
  );
};
