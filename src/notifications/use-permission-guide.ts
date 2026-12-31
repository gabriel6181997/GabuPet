import { useEffect, useState } from "react";

import { requestNotificationPermission } from "./request-permission";

/** 端末の通知がオフのときに、端末の設定への案内を出す。画面を開いたときと、スイッチをオンにしたときに確かめる */
export const usePermissionGuide = () => {
  const [isGuideVisible, setIsGuideVisible] = useState(false);

  useEffect(() => {
    let isActive = true;

    const checkOnOpen = async () => {
      const { isGranted, hasAsked } = await requestNotificationPermission();

      // 今ここで断った人に、続けて案内は出さない
      if (isActive && !isGranted && !hasAsked) {
        setIsGuideVisible(true);
      }
    };

    void checkOnOpen();

    return () => {
      isActive = false;
    };
  }, []);

  const checkPermission = async () => {
    const { isGranted } = await requestNotificationPermission();

    if (!isGranted) {
      setIsGuideVisible(true);
    }
  };

  const closeGuide = () => {
    setIsGuideVisible(false);
  };

  return { isGuideVisible, checkPermission, closeGuide };
};
