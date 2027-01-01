import { type AuthError } from "@supabase/supabase-js";

import { browserSignInClient, supabase } from "@/supabase/client";

import { getAuthErrorKey } from "./auth-error";
import { authProviders } from "./auth-providers";
import { type SocialSignInResult } from "./browser-sign-in";
import { type SafariSignInOptions } from "./open-sign-in-page";
import { getAuthPageOptions, requestAuthCode } from "./request-auth-code";
import { type SocialProvider } from "./session-provider";

/** 連携したあとの利用者を読み直す。端末に保存したログインの状態も、新しくなる */
const refreshUser = async (): Promise<SocialSignInResult> => {
  const { data, error } = await supabase.auth.refreshSession();

  if (error) {
    return { errorKey: getAuthErrorKey(error, "error.link") };
  }

  return data.user ? { user: data.user } : { errorKey: "error.link" };
};

/**
 * 連携を断られたときの結果。email_exists は、メールアドレスのない人が連携しようとしたアカウントの
 * メールアドレスを、別の人が GabuPet で使っているとき
 */
export const getRefusedLinkResult = async (
  provider: SocialProvider,
  errorCode: string | null | undefined,
): Promise<SocialSignInResult> => {
  if (errorCode !== "identity_already_exists" && errorCode !== "email_exists") {
    return { errorKey: "error.link" };
  }

  // 前に連携できたのに、途中で画面を閉じたり、ほかの端末で連携したりして、表示だけが古いことがある
  const result = await refreshUser();

  if (result !== "canceled" && "user" in result) {
    const providers: unknown = result.user.app_metadata.providers;

    if (Array.isArray(providers) && providers.includes(authProviders[provider])) {
      return result;
    }

    return { errorKey: "error.linkInUse" };
  }

  return result;
};

/** 通信の失敗や回数の上限は、その文を出す。断られたときは、理由を確かめる */
export const getFailedLinkResult = async (provider: SocialProvider, error: AuthError): Promise<SocialSignInResult> => {
  const errorKey = getAuthErrorKey(error, "error.link");

  return errorKey === "error.link" ? getRefusedLinkResult(provider, error.code) : { errorKey };
};

/** ブラウザでサービスのページを開き、ログインしているアカウントに足す */
export const linkWithBrowser = async (
  provider: SocialProvider,
  options?: SafariSignInOptions,
): Promise<SocialSignInResult> => {
  const { data: current, error: currentError } = await supabase.auth.getSession();

  if (currentError || current.session === null) {
    return { errorKey: currentError ? getAuthErrorKey(currentError, "error.link") : "error.link" };
  }

  // supabase で始めると、戻り先の URL にログインの情報がそのまま入る。今のログインを渡して、別のクライアントで始める
  const { error: sessionError } = await browserSignInClient.auth.setSession(current.session);

  if (sessionError) {
    return { errorKey: getAuthErrorKey(sessionError, "error.link") };
  }

  const pageOptions = getAuthPageOptions(provider);
  const { data, error } = await browserSignInClient.auth.linkIdentity({
    provider: authProviders[provider],
    options: pageOptions,
  });

  if (error) {
    return getFailedLinkResult(provider, error);
  }

  const result = await requestAuthCode(provider, data.url, pageOptions.redirectTo, options);

  if (result === "canceled") {
    return "canceled";
  }

  // 連携は、戻ってくる前にサーバーで終わっている。今のログインを続けるので、コードは使わない
  return "errorCode" in result ? getRefusedLinkResult(provider, result.errorCode) : refreshUser();
};
