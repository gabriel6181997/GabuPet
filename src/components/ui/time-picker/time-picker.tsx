import { useState } from "react";

import { PickerModal } from "@/components/ui/picker-modal";

import { TimeWheel } from "./time-wheel";
import { type TimePickerProps } from "./types";

/** 時刻を選ぶ画面（iOS・Web）。「完了」を押すまでは選んだことにしない。表示している間だけ置く */
export const TimePicker = (props: TimePickerProps) => {
  const [time, setTime] = useState(props.value);

  const handleTimeChange = (nextTime: string) => {
    setTime(nextTime);
  };

  const handleDone = () => {
    props.onSelect(time);
  };

  return (
    <PickerModal title={props.title} onClose={props.onClose} onDone={handleDone}>
      <TimeWheel value={time} onChange={handleTimeChange} />
    </PickerModal>
  );
};
