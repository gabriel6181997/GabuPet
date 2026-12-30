import { useEffect, useState } from "react";
import { AppState } from "react-native";

import { toDateString } from "@/utils/date";

const getToday = () => {
  return toDateString(new Date());
};

/** 今日の日付。閉じずに置いていたアプリを次の日に開いても、「あと○日」が古いままにならないようにする */
export const useToday = () => {
  const [today, setToday] = useState(getToday);

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        setToday(getToday());
      }
    });

    return () => {
      subscription.remove();
    };
  }, []);

  return today;
};
