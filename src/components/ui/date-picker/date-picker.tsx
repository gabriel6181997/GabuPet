import { useState } from "react";

import { PickerModal } from "@/components/ui/picker-modal";

import { DateWheel } from "./date-wheel";
import { type DatePickerProps } from "./types";

/** 日付を選ぶ画面（iOS・Web）。下から出し、「完了」を押すまでは選んだことにしない。表示している間だけ置く */
export const DatePicker = (props: DatePickerProps) => {
  const [date, setDate] = useState(props.value);

  const handleDateChange = (nextDate: typeof date) => {
    setDate(nextDate);
  };

  const handleClose = () => {
    props.onClose();
  };

  const handleDonePress = () => {
    props.onSelect(date);
  };

  return (
    <PickerModal title={props.title} onClose={handleClose} onDone={handleDonePress}>
      <DateWheel
        maximumDate={props.maximumDate}
        minimumDate={props.minimumDate}
        value={date}
        onChange={handleDateChange}
      />
    </PickerModal>
  );
};
