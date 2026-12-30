import {
  AndroidImportance,
  getPermissionsAsync,
  requestPermissionsAsync,
  setNotificationChannelAsync,
} from "expo-notifications";
import { Platform } from "react-native";

/**
 * 端末の通知の許可を求める。前に答えたことがあるときは、何も出さない。
 * 断られても失敗しても、アプリは使えるので、呼ぶ側は結果を待つだけでよい
 */
export const requestNotificationPermission = async () => {
  // Web 版は動作を確かめるためのもので、通知は使わない
  if (Platform.OS === "web") {
    return;
  }

  try {
    if (Platform.OS === "android") {
      // Android 13 からは、通知の種類（チャンネル）を1つ作るまで、許可の画面が出ない
      await setNotificationChannelAsync("default", { name: "GabuPet", importance: AndroidImportance.DEFAULT });
    }

    const { granted: isGranted } = await getPermissionsAsync();

    if (!isGranted) {
      await requestPermissionsAsync();
    }
  } catch (error) {
    console.warn("通知の許可を求められませんでした", error);
  }
};
