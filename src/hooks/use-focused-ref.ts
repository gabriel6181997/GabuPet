import { useFocusEffect } from "expo-router";
import { useCallback, useRef } from "react";

/** 今この画面を開いているか。保存や送信を待っている間に前の画面へ戻った人を、次の画面へ進めないために使う */
export const useFocusedRef = () => {
  const isFocusedRef = useRef(false);

  useFocusEffect(
    useCallback(() => {
      isFocusedRef.current = true;

      return () => {
        isFocusedRef.current = false;
      };
    }, []),
  );

  return isFocusedRef;
};
