import { useEffect, useState } from "react";
import { AppState } from "react-native";

import { toDateString } from "@/utils/date";

const getToday = () => {
  return toDateString(new Date());
};

const getMsUntilTomorrow = () => {
  const now = new Date();

  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime() - now.getTime();
};

/** 今日の日付。閉じずに置いていたアプリを次の日に開いても、開いたまま0時を過ぎても、「あと○日」が古いままにならないようにする */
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

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;

    const scheduleUpdate = () => {
      // 時計より少し早く動くことがあるので、0時を過ぎてから読む
      timer = setTimeout(() => {
        setToday(getToday());
        scheduleUpdate();
      }, getMsUntilTomorrow() + 1000);
    };

    scheduleUpdate();

    return () => {
      clearTimeout(timer);
    };
  }, []);

  return today;
};
