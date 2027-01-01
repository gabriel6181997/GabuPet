import { createURL } from "expo-linking";
import { Platform } from "react-native";

import { openSignInPage, openSignInPageInSafari, type SafariSignInOptions } from "./open-sign-in-page";
import { type SocialProvider } from "./session-provider";

/** code は、このアプリだけがログインの情報と交換できる。errorCode は、Supabase が断った理由（わからないときは null） */
export type AuthCodeResult = { code: string } | { errorCode: string | null } | "canceled";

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

/** サービスのページを開く前に、Supabase に渡すもの。ログインでも連携でも同じ */
export const getAuthPageOptions = (provider: SocialProvider) => {
  return {
    // "/" を付けて gabupet:/// にする。gabupet:// だと Supabase が gabupet: に縮めて返し、アプリが戻ってきたことに気づけない
    redirectTo: createURL("/"),
    skipBrowserRedirect: true,
    // ブラウザに前のログインが残っていても、どのアカウントを使うかを選べるようにする
    queryParams: provider === "google" ? { prompt: "select_account" } : undefined,
  };
};

/** サービスのページを開き、戻ってきた URL からコードを受け取る */
export const requestAuthCode = async (
  provider: SocialProvider,
  pageUrl: string,
  redirectTo: string,
  options?: SafariSignInOptions,
): Promise<AuthCodeResult> => {
  // iPhone では、アプリの中で開いたページから LINE アプリが自動で開かず、エラーの文が出るので、Safari で開く
  const returnUrl =
    options !== undefined && provider === "line" && Platform.OS === "ios"
      ? await openSignInPageInSafari(pageUrl, redirectTo, options)
      : await openSignInPage(pageUrl, redirectTo);

  if (returnUrl === null || isCanceled(returnUrl)) {
    return "canceled";
  }

  const code = readParam(returnUrl, "code");

  if (code === null) {
    console.warn("ブラウザでの手続きに失敗しました", provider, readParam(returnUrl, "error_description"));

    return { errorCode: readParam(returnUrl, "error_code") };
  }

  return { code };
};
