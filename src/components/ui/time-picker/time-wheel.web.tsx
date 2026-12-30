import { type ChangeEvent } from "react";

import { type TimeWheelProps } from "./types";

/** 時刻を選ぶ欄（Web）。iOS・Android の部品は Web では何も出ないので、動作を確かめるためにブラウザーの欄を使う */
export const TimeWheel = (props: TimeWheelProps) => {
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    // 入力の途中では空になる
    if (event.target.value !== "") {
      props.onChange(event.target.value);
    }
  };

  return (
    <input
      aria-label="time"
      style={{ alignSelf: "center", padding: 12, fontSize: 18 }}
      type="time"
      value={props.value}
      onChange={handleChange}
    />
  );
};
