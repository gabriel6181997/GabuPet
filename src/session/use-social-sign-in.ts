import { useState } from "react";

import { signInWithApple } from "./apple-sign-in";
import { type AuthErrorKey } from "./auth-error";
import { signInWithBrowser } from "./browser-sign-in";
import { type SocialProvider } from "./session-provider";
import { useSignIn } from "./use-sign-in";

/** ログイン画面の、LINE・Apple・Google のボタン */
export const useSocialSignIn = () => {
  const { startSession } = useSignIn();
  const [pendingProvider, setPendingProvider] = useState<SocialProvider | null>(null);
  const [errorKey, setErrorKey] = useState<AuthErrorKey | null>(null);

  const start = async (provider: SocialProvider): Promise<AuthErrorKey | null> => {
    try {
      const result = await (provider === "apple" ? signInWithApple() : signInWithBrowser(provider));

      if (result === "canceled") {
        return null;
      }

      return "errorKey" in result ? result.errorKey : await startSession(result.user);
    } catch (error) {
      console.warn("ログインできませんでした", provider, error);

      return "error.signIn";
    }
  };

  const signIn = async (provider: SocialProvider) => {
    setErrorKey(null);
    setPendingProvider(provider);
    setErrorKey(await start(provider));
    setPendingProvider(null);
  };

  return { signIn, pendingProvider, errorKey };
};
