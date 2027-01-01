import {
  type AppleAuthenticationCredential,
  AppleAuthenticationScope,
  formatFullName,
  signInAsync,
} from "expo-apple-authentication";
import { CryptoDigestAlgorithm, digestStringAsync, randomUUID } from "expo-crypto";

import { supabase } from "@/supabase/client";

import { saveFullName } from "./account-metadata-api";
import { getAuthErrorKey } from "./auth-error";
import { type SocialSignInResult } from "./browser-sign-in";

/** iPhone の Apple の画面を出す。途中でやめたときは null */
const requestCredential = async (hashedNonce: string): Promise<AppleAuthenticationCredential | null> => {
  try {
    return await signInAsync({
      requestedScopes: [AppleAuthenticationScope.FULL_NAME, AppleAuthenticationScope.EMAIL],
      nonce: hashedNonce,
    });
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ERR_REQUEST_CANCELED") {
      return null;
    }

    throw error;
  }
};

/** iPhone の、Apple でのログイン。ブラウザを開かずに、iPhone の画面で確かめる */
export const signInWithApple = async (): Promise<SocialSignInResult> => {
  // 盗まれたトークンを使い回されないように、1回だけの値を付ける。Apple にはハッシュを、Supabase には元の値を渡す
  const nonce = randomUUID();
  const credential = await requestCredential(await digestStringAsync(CryptoDigestAlgorithm.SHA256, nonce));

  if (credential === null) {
    return "canceled";
  }

  if (credential.identityToken === null) {
    return { errorKey: "error.signIn" };
  }

  const { data, error } = await supabase.auth.signInWithIdToken({
    provider: "apple",
    token: credential.identityToken,
    nonce,
  });

  if (error) {
    console.warn("Apple でログインできませんでした", error);

    return { errorKey: getAuthErrorKey(error, "error.signIn") };
  }

  const fullName = credential.fullName ? formatFullName(credential.fullName).trim() : "";

  return { user: fullName === "" ? data.user : await saveFullName(data.user, fullName) };
};
