import { useEffect, useRef } from "react";

/** この画面がまだ残っているか。上にシートを重ねただけなら true のまま、前の画面へ戻ると false になる */
export const useMountedRef = () => {
  const isMountedRef = useRef(false);

  useEffect(() => {
    isMountedRef.current = true;

    return () => {
      isMountedRef.current = false;
    };
  }, []);

  return isMountedRef;
};
