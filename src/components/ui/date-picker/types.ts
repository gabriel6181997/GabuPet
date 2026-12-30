import { type DateString } from "@/utils/date";

export type DatePickerProps = {
  title: string;
  /** 開いたときに選んでおく日付 */
  value: DateString;
  minimumDate?: DateString;
  maximumDate?: DateString;
  onSelect: (date: DateString) => void;
  onClose: () => void;
};

export type DateWheelProps = Pick<DatePickerProps, "value" | "minimumDate" | "maximumDate"> & {
  onChange: (date: DateString) => void;
};
