import { useEffect, useRef, useState } from "react";

import { signInWithApple } from "./apple-sign-in";
import { type AuthErrorKey } from "./auth-error";
import { signInWithBrowser } from "./browser-sign-in";
import { type SafariSignInOptions } from "./open-sign-in-page";
import { type SocialProvider } from "./session-provider";
import { useSignIn } from "./use-sign-in";

/** ログイン画面の、LINE・Apple・Google のボタン */
export const useSocialSignIn = () => {
  const { startSession } = useSignIn();
  const [pendingProvider, setPendingProvider] = useState<SocialProvider | null>(null);
  const [errorKey, setErrorKey] = useState<AuthErrorKey | null>(null);

  /** いちばん新しいログインを止めるもの */
  const controllerRef = useRef<AbortController | null>(null);

  // ほかの方法でログインしてこの画面が閉じたあとに、Safari からの結果でログインし直さないようにする
  useEffect(() => {
    return () => {
      controllerRef.current?.abort();
    };
  }, []);

  const start = async (provider: SocialProvider, options: SafariSignInOptions): Promise<AuthErrorKey | null> => {
    try {
      const result = await (provider === "apple" ? signInWithApple() : signInWithBrowser(provider, options));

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
    controllerRef.current?.abort();

    const controller = new AbortController();

    controllerRef.current = controller;
    setErrorKey(null);
    setPendingProvider(provider);

    const nextErrorKey = await start(provider, {
      signal: controller.signal,
      onPendingChange: (isPending) => {
        setPendingProvider(isPending ? provider : null);
      },
    });

    // 別のログインを始めていたら、そちらの表示を変えない
    if (controller.signal.aborted) {
      return;
    }

    setErrorKey(nextErrorKey);
    setPendingProvider(null);
  };

  return { signIn, pendingProvider, errorKey };
};
