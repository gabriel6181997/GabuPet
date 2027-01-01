import { addEventListener, openURL } from "expo-linking";
import { openAuthSessionAsync } from "expo-web-browser";
import { AppState } from "react-native";

/** ログインが終わって戻ってきた URL か。Supabase は、うまくいくと code を、失敗すると error を付けて返す */
export const isSignInReturnUrl = (url: string) => {
  return /[?#&](code|error)=/.test(url);
};

/** アプリの中でログインのページを開き、戻ってきた URL を返す。途中で閉じたときは null */
export const openSignInPage = async (url: string, redirectTo: string): Promise<string | null> => {
  const result = await openAuthSessionAsync(url, redirectTo);

  return result.type === "success" ? result.url : null;
};

/** アプリに戻ってから、ログインの結果が届くのを待つ時間。これを過ぎたら、途中でやめたことにする */
const RETURN_WAIT_MS = 1500;

/**
 * iPhone の Safari でログインのページを開き、戻ってきた URL を返す。結果のないままアプリに戻ってきたときは null。
 * アプリの中で開くページ（openSignInPage）からは、LINE アプリが自動で開かない
 */
export const openSignInPageInSafari = async (url: string, redirectTo: string): Promise<string | null> => {
  return new Promise((resolve, reject) => {
    let hasLeftApp = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const finish = (returnUrl: string | null) => {
      clearTimeout(timer);
      linkSubscription.remove();
      appStateSubscription.remove();
      resolve(returnUrl);
    };

    const linkSubscription = addEventListener("url", (event) => {
      if (event.url.startsWith(redirectTo) && isSignInReturnUrl(event.url)) {
        finish(event.url);
      }
    });

    const appStateSubscription = AppState.addEventListener("change", (state) => {
      clearTimeout(timer);

      if (state === "background") {
        hasLeftApp = true;
      } else if (state === "active" && hasLeftApp) {
        timer = setTimeout(() => {
          finish(null);
        }, RETURN_WAIT_MS);
      }
    });

    openURL(url).catch((error: unknown) => {
      // 先に reject する。finish のあとでは、失敗したことが伝わらない
      reject(error instanceof Error ? error : new Error(String(error)));
      finish(null);
    });
  });
};
