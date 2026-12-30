import { useEffect, useState } from "react";

const getSecondsLeft = (endsAt: number) => {
  return Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
};

/** 0になるまで1秒ずつ数える。アプリを裏に回していた間の分も進むように、終わる時刻から計算する */
export const useCountdown = (seconds: number) => {
  const [endsAt, setEndsAt] = useState(() => {
    return Date.now() + seconds * 1000;
  });
  const [secondsLeft, setSecondsLeft] = useState(seconds);

  useEffect(() => {
    const timer = setInterval(() => {
      const nextSecondsLeft = getSecondsLeft(endsAt);
      setSecondsLeft(nextSecondsLeft);

      if (nextSecondsLeft === 0) {
        clearInterval(timer);
      }
    }, 1000);

    return () => {
      clearInterval(timer);
    };
  }, [endsAt]);

  const restart = () => {
    setEndsAt(Date.now() + seconds * 1000);
    setSecondsLeft(seconds);
  };

  return { secondsLeft, restart };
};
