import { getExactAlarmPermissionsAsync, requestExactAlarmPermissionsAsync } from "expo-notifications";
import { useEffect, useState } from "react";
import { AppState, Platform } from "react-native";

/**
 * Android 14 からは、端末の設定で許可しないと、お薬の時間ちょうどに届かないことがある。
 * iPhone と、自動で許可される Android では、isMissing はいつも false
 */
export const useExactAlarm = () => {
  const [isMissing, setIsMissing] = useState(false);

  useEffect(() => {
    if (Platform.OS !== "android") {
      return;
    }

    let isActive = true;

    const check = async () => {
      try {
        const { granted: isGranted } = await getExactAlarmPermissionsAsync();

        if (isActive) {
          setIsMissing(!isGranted);
        }
      } catch (error) {
        console.warn("時間ぴったりに知らせる許可を確かめられませんでした", error);
      }
    };

    void check();

    // 端末の設定から戻ってきたとき
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        void check();
      }
    });

    return () => {
      isActive = false;
      subscription.remove();
    };
  }, []);

  /** 端末の設定の画面を開く。許可すると ReminderSync が予約を入れ直す */
  const openSettings = () => {
    requestExactAlarmPermissionsAsync().catch((error: unknown) => {
      console.warn("端末の設定を開けませんでした", error);
    });
  };

  return { isMissing, openSettings };
};
