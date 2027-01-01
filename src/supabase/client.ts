import "./install-crypto";

import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";
import { AppState, Platform } from "react-native";

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const publishableKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!url || !publishableKey) {
  throw new Error(".env に EXPO_PUBLIC_SUPABASE_URL と EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY を入れてください");
}

/** ログインの状態を端末に保存するときの名前 */
export const authStorageKey = "supabaseAuth";

/** ログインの状態を端末に保存するので、アプリを開き直してもログインしたままになる */
export const supabase = createClient(url, publishableKey, {
  auth: { storage: AsyncStorage, storageKey: authStorageKey, detectSessionInUrl: false },
});

/**
 * 確認コードを確かめるときだけに使う。ログインの状態は端末に保存しない。
 * コードが合うとログイン済みになるので、パスワードの保存が終わるまで、アプリのログインとは分けておく
 */
export const verificationClient = createClient(url, publishableKey, {
  auth: {
    storageKey: "supabaseVerification",
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
});

/**
 * ブラウザを開いてログインするときだけに使う。ログインの状態は端末に保存しない。
 * pkce にすると、戻り先の URL にはログインの情報ではなく、ログインを始めたアプリだけが使えるコードが入る
 */
export const browserSignInClient = createClient(url, publishableKey, {
  auth: {
    storageKey: "supabaseBrowserSignIn",
    flowType: "pkce",
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
});

// iOS・Android では、アプリを裏に回している間は更新を止める。Web版は supabase-js が自分で切り替える
if (Platform.OS !== "web") {
  AppState.addEventListener("change", (state) => {
    if (state === "active") {
      supabase.auth.startAutoRefresh();
    } else {
      supabase.auth.stopAutoRefresh();
    }
  });
}
