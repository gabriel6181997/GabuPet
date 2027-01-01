import { type User } from "@supabase/supabase-js";
import { createURL } from "expo-linking";
import { maybeCompleteAuthSession } from "expo-web-browser";
import { Platform } from "react-native";

import { browserSignInClient, supabase } from "@/supabase/client";

import { type AuthErrorKey, getAuthErrorKey } from "./auth-error";
import { authProviders } from "./auth-providers";
import { openSignInPage, openSignInPageInSafari, type SafariSignInOptions } from "./open-sign-in-page";
import { type SocialProvider } from "./session-provider";

/** canceled は、途中でやめたとき。何も知らせない */
export type SocialSignInResult = { user: User } | { errorKey: AuthErrorKey } | "canceled";

// Web版で、ログインのページから戻ってきたページを閉じて、元のページに結果を渡す。iOS・Android では何もしない
maybeCompleteAuthSession();

/** 戻り先の URL から値を読む。失敗したときは、? ではなく # のうしろに付くことがある */
const readParam = (url: string, name: string) => {
  const { searchParams, hash } = new URL(url);

  return searchParams.get(name) ?? new URLSearchParams(hash.slice(1)).get(name);
};

/** ログインのページで「キャンセル」を押したか。Apple だけ、返ってくる言葉が違う */
const isCanceled = (url: string) => {
  const error = readParam(url, "error");

  // access_denied は、Supabase がログインを断ったときにも使われる。そのときは error_code が付く
  return error === "user_cancelled_authorize" || (error === "access_denied" && readParam(url, "error_code") === null);
};

/**
 * ブラウザでサービスのページを開いてログインする。
 * 戻り先の URL はほかのアプリに横取りされることがあるので、ログインの情報ではなく、このアプリだけが使えるコードを受け取る
 */
export const signInWithBrowser = async (
  provider: SocialProvider,
  options?: SafariSignInOptions,
): Promise<SocialSignInResult> => {
  // "/" を付けて gabupet:/// にする。gabupet:// だと Supabase が gabupet: に縮めて返し、アプリが戻ってきたことに気づけない
  const redirectTo = createURL("/");
  const { data, error } = await browserSignInClient.auth.signInWithOAuth({
    provider: authProviders[provider],
    options: {
      redirectTo,
      skipBrowserRedirect: true,
      // ブラウザに前のログインが残っていても、どのアカウントを使うかを選べるようにする
      queryParams: provider === "google" ? { prompt: "select_account" } : undefined,
    },
  });

  if (error) {
    return { errorKey: getAuthErrorKey(error, "error.signIn") };
  }

  // iPhone では、アプリの中で開いたページから LINE アプリが自動で開かず、エラーの文が出るので、Safari で開く
  const returnUrl =
    options !== undefined && provider === "line" && Platform.OS === "ios"
      ? await openSignInPageInSafari(data.url, redirectTo, options)
      : await openSignInPage(data.url, redirectTo);

  if (returnUrl === null || isCanceled(returnUrl)) {
    return "canceled";
  }

  const code = readParam(returnUrl, "code");

  if (code === null) {
    console.warn("ブラウザでログインできませんでした", readParam(returnUrl, "error_description"));

    return { errorKey: "error.signIn" };
  }

  const { data: exchanged, error: exchangeError } = await browserSignInClient.auth.exchangeCodeForSession(code);

  if (exchangeError) {
    return { errorKey: getAuthErrorKey(exchangeError, "error.signIn") };
  }

  const { data: signedIn, error: sessionError } = await supabase.auth.setSession(exchanged.session);

  if (sessionError) {
    return { errorKey: getAuthErrorKey(sessionError, "error.signIn") };
  }

  return signedIn.user ? { user: signedIn.user } : { errorKey: "error.signIn" };
};
