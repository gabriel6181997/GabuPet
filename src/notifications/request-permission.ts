import {
  AndroidImportance,
  getPermissionsAsync,
  requestPermissionsAsync,
  setNotificationChannelAsync,
} from "expo-notifications";
import { Platform } from "react-native";

type PermissionResult = {
  isGranted: boolean;
  /** 許可を求める端末の画面を、今回出したか */
  hasAsked: boolean;
};

/**
 * 端末の通知の許可を確かめ、まだ答えていないときは許可を求める。前に断られているときは、何も出さない。
 * 断られても失敗しても、アプリは使える
 */
export const requestNotificationPermission = async (): Promise<PermissionResult> => {
  // Web 版は動作を確かめるためのもので、通知は使わない
  if (Platform.OS === "web") {
    return { isGranted: true, hasAsked: false };
  }

  try {
    if (Platform.OS === "android") {
      // Android 13 からは、通知の種類（チャンネル）を1つ作るまで、許可の画面が出ない
      await setNotificationChannelAsync("default", { name: "GabuPet", importance: AndroidImportance.DEFAULT });
    }

    const { granted: isGranted, canAskAgain: shouldAsk } = await getPermissionsAsync();

    if (isGranted || !shouldAsk) {
      return { isGranted, hasAsked: false };
    }

    const { granted: isGrantedNow } = await requestPermissionsAsync();

    return { isGranted: isGrantedNow, hasAsked: true };
  } catch (error) {
    console.warn("通知の許可を求められませんでした", error);

    // 許可がないとは限らないので、設定への案内は出さない
    return { isGranted: true, hasAsked: false };
  }
};
