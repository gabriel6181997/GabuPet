import { type ChangeEvent } from "react";

import { type DateString } from "@/utils/date";

import { type DateWheelProps } from "./types";

/** 日付を選ぶ欄（Web）。iOS・Android の部品は Web では何も出ないので、動作を確かめるためにブラウザーの欄を使う */
export const DateWheel = (props: DateWheelProps) => {
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    // 入力の途中では空になる
    if (event.target.value !== "") {
      props.onChange(event.target.value as DateString);
    }
  };

  return (
    <input
      aria-label="date"
      max={props.maximumDate}
      min={props.minimumDate}
      style={{ alignSelf: "center", padding: 12, fontSize: 18 }}
      type="date"
      value={props.value}
      onChange={handleChange}
    />
  );
};
