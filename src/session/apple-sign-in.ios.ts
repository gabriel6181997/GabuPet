import { AppleAuthenticationScope, formatFullName, signInAsync } from "expo-apple-authentication";
import { CryptoDigestAlgorithm, digestStringAsync, randomUUID } from "expo-crypto";

import { supabase } from "@/supabase/client";

import { saveFullName } from "./account-metadata-api";
import { getAuthErrorKey } from "./auth-error";
import { type SocialSignInResult } from "./browser-sign-in";
import { getFailedLinkResult } from "./link-provider";

type AppleCredential = {
  token: string;
  nonce: string;
  fullName: string;
};

/** iPhone の Apple の画面を出す。途中でやめたときは canceled、トークンをもらえなかったときは null */
const requestCredential = async (): Promise<AppleCredential | "canceled" | null> => {
  // 盗まれたトークンを使い回されないように、1回だけの値を付ける。Apple にはハッシュを、Supabase には元の値を渡す
  const nonce = randomUUID();

  try {
    const credential = await signInAsync({
      requestedScopes: [AppleAuthenticationScope.FULL_NAME, AppleAuthenticationScope.EMAIL],
      nonce: await digestStringAsync(CryptoDigestAlgorithm.SHA256, nonce),
    });

    if (credential.identityToken === null) {
      return null;
    }

    return {
      token: credential.identityToken,
      nonce,
      fullName: credential.fullName ? formatFullName(credential.fullName).trim() : "",
    };
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ERR_REQUEST_CANCELED") {
      return "canceled";
    }

    throw error;
  }
};

/** iPhone の、Apple でのログイン。ブラウザを開かずに、iPhone の画面で確かめる */
export const signInWithApple = async (): Promise<SocialSignInResult> => {
  const credential = await requestCredential();

  if (credential === "canceled") {
    return "canceled";
  }

  if (credential === null) {
    return { errorKey: "error.signIn" };
  }

  const { token, nonce, fullName } = credential;
  const { data, error } = await supabase.auth.signInWithIdToken({ provider: "apple", token, nonce });

  if (error) {
    console.warn("Apple でログインできませんでした", error);

    return { errorKey: getAuthErrorKey(error, "error.signIn") };
  }

  return { user: fullName === "" ? data.user : await saveFullName(data.user, fullName) };
};

/** iPhone で、ログインしているアカウントに Apple を足す。飼い主の名前はもう決まっているので、Apple の名前は使わない */
export const linkApple = async (): Promise<SocialSignInResult> => {
  const credential = await requestCredential();

  if (credential === "canceled") {
    return "canceled";
  }

  if (credential === null) {
    return { errorKey: "error.link" };
  }

  const { token, nonce } = credential;
  const { data, error } = await supabase.auth.linkIdentity({ provider: "apple", token, nonce });

  if (error) {
    console.warn("Apple と連携できませんでした", error);

    return getFailedLinkResult("apple", error);
  }

  return data.user ? { user: data.user } : { errorKey: "error.link" };
};
