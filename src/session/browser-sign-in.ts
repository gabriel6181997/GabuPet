import { type User } from "@supabase/supabase-js";

import { browserSignInClient, supabase } from "@/supabase/client";

import { type AuthErrorKey, getAuthErrorKey } from "./auth-error";
import { authProviders } from "./auth-providers";
import { type SafariSignInOptions } from "./open-sign-in-page";
import { getAuthPageOptions, requestAuthCode } from "./request-auth-code";
import { type SocialProvider } from "./session-provider";

/** ログインや連携の結果。canceled は、途中でやめたとき。何も知らせない */
export type SocialSignInResult = { user: User } | { errorKey: AuthErrorKey } | "canceled";

/**
 * ブラウザでサービスのページを開いてログインする。
 * 戻り先の URL はほかのアプリに横取りされることがあるので、ログインの情報ではなく、このアプリだけが使えるコードを受け取る
 */
export const signInWithBrowser = async (
  provider: SocialProvider,
  options?: SafariSignInOptions,
): Promise<SocialSignInResult> => {
  const pageOptions = getAuthPageOptions(provider);
  const { data, error } = await browserSignInClient.auth.signInWithOAuth({
    provider: authProviders[provider],
    options: pageOptions,
  });

  if (error) {
    return { errorKey: getAuthErrorKey(error, "error.signIn") };
  }

  const result = await requestAuthCode(provider, data.url, pageOptions.redirectTo, options);

  if (result === "canceled") {
    return "canceled";
  }

  if ("errorCode" in result) {
    return { errorKey: "error.signIn" };
  }

  const { data: exchanged, error: exchangeError } = await browserSignInClient.auth.exchangeCodeForSession(result.code);

  if (exchangeError) {
    return { errorKey: getAuthErrorKey(exchangeError, "error.signIn") };
  }

  const { data: signedIn, error: sessionError } = await supabase.auth.setSession(exchanged.session);

  if (sessionError) {
    return { errorKey: getAuthErrorKey(sessionError, "error.signIn") };
  }

  return signedIn.user ? { user: signedIn.user } : { errorKey: "error.signIn" };
};
