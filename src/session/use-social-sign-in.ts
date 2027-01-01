import { useState } from "react";

import { signInWithApple } from "./apple-sign-in";
import { type AuthErrorKey } from "./auth-error";
import { type SocialProvider } from "./session-provider";
import { useSignIn } from "./use-sign-in";

/** ログイン画面の、LINE・Apple・Google のボタン */
export const useSocialSignIn = () => {
  const { signUp, startSession } = useSignIn();
  const [pendingProvider, setPendingProvider] = useState<SocialProvider | null>(null);
  const [errorKey, setErrorKey] = useState<AuthErrorKey | null>(null);

  const startWithApple = async (): Promise<AuthErrorKey | null> => {
    try {
      const result = await signInWithApple();

      if (result === "canceled") {
        return null;
      }

      return "errorKey" in result ? result.errorKey : await startSession(result.user);
    } catch (error) {
      console.warn("Apple でログインできませんでした", error);

      return "error.signIn";
    }
  };

  const signIn = async (provider: SocialProvider) => {
    // LINE・Google は、まだつないでいない
    if (provider !== "apple") {
      signUp(provider);

      return;
    }

    setErrorKey(null);
    setPendingProvider(provider);
    setErrorKey(await startWithApple());
    setPendingProvider(null);
  };

  return { signIn, pendingProvider, errorKey };
};
