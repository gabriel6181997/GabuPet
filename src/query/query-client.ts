import { focusManager, onlineManager, QueryClient } from "@tanstack/react-query";
import { addNetworkStateListener, getNetworkStateAsync, type NetworkState, NetworkStateType } from "expo-network";
import { AppState, Platform } from "react-native";

/** 写真に付ける名前の先頭。query-copy.ts でも使う */
export const photoKey = "photos";

/** サーバーから読んだデータを持つ。アプリを開いたとき・アプリに戻ったとき・電波が戻ったときに読み直す */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // 時間がたっても消さず、端末の写しに残す。数字にすると、約24日を超えたときにすぐ消えてしまう
      gcTime: Infinity,
      // supabase-js が、つながらないときに3回やり直す。ここでもやり直すと、エラーが出るまで30秒以上かかる
      retry: false,
    },
  },
});

// 写真は大きいので、画面を閉じて5分たったら消す。差し替えると置き場所が変わるので、一度読んだら読み直さない
queryClient.setQueryDefaults([photoKey], { gcTime: 5 * 60 * 1000, staleTime: Infinity });

// VPN などでは、つながっていても種類が UNKNOWN になる。isConnected は false のことがあるので、種類で見分ける
const isOnline = (state: NetworkState) => {
  return state.type !== NetworkStateType.NONE;
};

onlineManager.setEventListener((setOnline) => {
  let hasChanged = false;

  const subscription = addNetworkStateListener((state) => {
    hasChanged = true;
    setOnline(isOnline(state));
  });

  getNetworkStateAsync()
    .then((state) => {
      if (!hasChanged) {
        setOnline(isOnline(state));
      }
    })
    .catch(() => {
      // わからないときは、つながっているとみなして読みに行く
    });

  return () => {
    subscription.remove();
  };
});

// iOS・Android では、裏から戻ったことを自分で伝える。Web版は TanStack Query が自分で見る。
// 通知センターや許可の画面を出しただけ（inactive）のときは、戻ったことにしない
if (Platform.OS !== "web") {
  AppState.addEventListener("change", (state) => {
    focusManager.setFocused(state !== "background");
  });
}
