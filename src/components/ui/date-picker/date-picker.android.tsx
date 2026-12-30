import { DateTimePicker } from "@expo/ui/community/datetime-picker";
import { useTranslation } from "react-i18next";
import { useCSSVariable } from "uniwind";

import { parseDate, toDateString } from "@/utils/date";

import { type DatePickerProps } from "./types";

/** 日付を選ぶ画面（Android）。端末のカレンダーのダイアログを出す。表示している間だけ置く */
export const DatePicker = (props: DatePickerProps) => {
  const { t } = useTranslation();
  const primaryColor = useCSSVariable("--color-primary");

  const handleValueChange = (_event: unknown, date: Date) => {
    props.onSelect(toDateString(date));
  };

  const handleDismiss = () => {
    props.onClose();
  };

  return (
    <DateTimePicker
      accentColor={String(primaryColor)}
      maximumDate={props.maximumDate && parseDate(props.maximumDate)}
      minimumDate={props.minimumDate && parseDate(props.minimumDate)}
      negativeButton={{ label: t("common.cancel") }}
      positiveButton={{ label: t("common.done") }}
      presentation="dialog"
      themeVariant="light"
      value={parseDate(props.value)}
      onDismiss={handleDismiss}
      onValueChange={handleValueChange}
    />
  );
};
