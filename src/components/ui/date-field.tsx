import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Keyboard } from "react-native";

import { DatePicker } from "@/components/ui/date-picker/date-picker";
import { SelectField } from "@/components/ui/select-field";
import { useToday } from "@/hooks/use-today";
import { useFormatters } from "@/i18n/use-formatters";
import { type DateString } from "@/utils/date";

type DateFieldProps = {
  label: string;
  labelBadge?: string;
  /** まだ選んでいないときは null */
  value: DateString | null;
  onChange: (date: DateString) => void;
  /** 任意の欄。選んだ日付を、onClear で消せるようにする */
  isClearable?: boolean;
  onClear?: () => void;
  minimumDate?: DateString;
  maximumDate?: DateString;
  /** 欄に出す文字を変えるとき（年齢をつけるなど）に渡す */
  formatValue?: (date: DateString) => string;
  /** まだ選んでいないときの文字 */
  placeholder?: string;
  hint?: string;
  error?: string;
  className?: string;
};

/** 日付の欄。押すと、日付を選ぶ画面を開く */
export const DateField = (props: DateFieldProps) => {
  const { t } = useTranslation();
  const { formatDate } = useFormatters();
  const today = useToday();
  const [isOpen, setIsOpen] = useState(false);
  const formatValue = props.formatValue ?? formatDate;

  // まだ選んでいないときは今日から始める。今日を選べない欄では、選べる日付の中でいちばん近い日にする
  let initialDate = props.value ?? today;

  if (props.minimumDate && initialDate < props.minimumDate) {
    initialDate = props.minimumDate;
  }

  if (props.maximumDate && initialDate > props.maximumDate) {
    initialDate = props.maximumDate;
  }

  const handlePress = () => {
    Keyboard.dismiss();
    setIsOpen(true);
  };

  const handleSelect = (date: DateString) => {
    setIsOpen(false);
    props.onChange(date);
  };

  const handleClose = () => {
    setIsOpen(false);
  };

  return (
    <>
      <SelectField
        className={props.className}
        error={props.error}
        hint={props.hint}
        icon="calendar"
        label={props.label}
        labelBadge={props.labelBadge}
        placeholder={props.placeholder ?? t("common.select")}
        value={props.value === null ? undefined : formatValue(props.value)}
        isClearable={props.isClearable}
        onClear={props.onClear}
        onPress={handlePress}
      />
      {isOpen && (
        <DatePicker
          maximumDate={props.maximumDate}
          minimumDate={props.minimumDate}
          title={props.label}
          value={initialDate}
          onClose={handleClose}
          onSelect={handleSelect}
        />
      )}
    </>
  );
};
