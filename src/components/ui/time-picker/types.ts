export type TimePickerProps = {
  title: string;
  /** 08:00 の形 */
  value: string;
  onSelect: (time: string) => void;
  onClose: () => void;
};

export type TimeWheelProps = Pick<TimePickerProps, "value"> & {
  onChange: (time: string) => void;
};
