import { useState } from "react";
import { Keyboard } from "react-native";

import { SelectField } from "@/components/ui/select-field";
import { TimePicker } from "@/components/ui/time-picker/time-picker";
import { useFormatters } from "@/i18n/use-formatters";

type TimeFieldProps = {
  label: string;
  /** 08:00 の形 */
  value: string;
  onChange: (time: string) => void;
  className?: string;
};

/** 時刻の欄。押すと、時刻を選ぶ画面を開く */
export const TimeField = (props: TimeFieldProps) => {
  const { formatTime } = useFormatters();
  const [isOpen, setIsOpen] = useState(false);

  const handlePress = () => {
    Keyboard.dismiss();
    setIsOpen(true);
  };

  const handleSelect = (time: string) => {
    setIsOpen(false);
    props.onChange(time);
  };

  const handleClose = () => {
    setIsOpen(false);
  };

  return (
    <>
      <SelectField
        className={props.className}
        icon="clock"
        label={props.label}
        value={formatTime(props.value)}
        onPress={handlePress}
      />
      {isOpen && <TimePicker title={props.label} value={props.value} onClose={handleClose} onSelect={handleSelect} />}
    </>
  );
};
