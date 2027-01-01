import { type User } from "@supabase/supabase-js";
import { createURL } from "expo-linking";
import { maybeCompleteAuthSession, openAuthSessionAsync } from "expo-web-browser";

import { browserSignInClient, supabase } from "@/supabase/client";

import { type AuthErrorKey, getAuthErrorKey } from "./auth-error";

/** canceled は、途中でやめたとき。何も知らせない */
export type SocialSignInResult = { user: User } | { errorKey: AuthErrorKey } | "canceled";

// Web版で、Apple から戻ってきたページを閉じて、元のページに結果を渡す。iOS・Android では何もしない
maybeCompleteAuthSession();

/** 戻り先の URL から値を読む。失敗したときは、? ではなく # のうしろに付くことがある */
const readParam = (url: string, name: string) => {
  const { searchParams, hash } = new URL(url);

  return searchParams.get(name) ?? new URLSearchParams(hash.slice(1)).get(name);
};

/**
 * Android と Web版の、Apple でのログイン。ブラウザで Apple のページを開く（iPhone は apple-sign-in.ios.ts）。
 * 戻り先の URL はほかのアプリに横取りされることがあるので、ログインの情報ではなく、このアプリだけが使えるコードを受け取る
 */
export const signInWithApple = async (): Promise<SocialSignInResult> => {
  // "/" を付けて gabupet:/// にする。gabupet:// だと Supabase が gabupet: に縮めて返し、アプリが戻ってきたことに気づけない
  const redirectTo = createURL("/");
  const { data, error } = await browserSignInClient.auth.signInWithOAuth({
    provider: "apple",
    options: { redirectTo, skipBrowserRedirect: true },
  });

  if (error) {
    return { errorKey: getAuthErrorKey(error, "error.signIn") };
  }

  const result = await openAuthSessionAsync(data.url, redirectTo);

  if (result.type !== "success" || readParam(result.url, "error") === "user_cancelled_authorize") {
    return "canceled";
  }

  const code = readParam(result.url, "code");

  if (code === null) {
    console.warn("Apple でログインできませんでした", readParam(result.url, "error_description"));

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
