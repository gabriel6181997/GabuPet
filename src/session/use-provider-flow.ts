import { useEffect, useRef, useState } from "react";

import { type AuthErrorKey } from "./auth-error";
import { type SocialSignInResult } from "./browser-sign-in";
import { type SafariSignInOptions } from "./open-sign-in-page";
import { type SocialProvider } from "./session-provider";

type ProviderFlowConfig = {
  /** サービスのページを開いて、結果を待つ */
  request: (provider: SocialProvider, options: SafariSignInOptions) => Promise<SocialSignInResult>;
  /** うまくいったとき。続きに失敗したら、画面に出す文のキーを返す */
  onSuccess: (user: Extract<SocialSignInResult, { user: unknown }>["user"]) => Promise<AuthErrorKey | null>;
  /** 思わぬ失敗のときの文 */
  fallbackErrorKey: AuthErrorKey;
};

type ProviderError = {
  key: AuthErrorKey;
  provider: SocialProvider;
};

/** LINE・Apple・Google のページを開くボタンの、進み具合とエラー。ログインと連携で使う */
export const useProviderFlow = (config: ProviderFlowConfig) => {
  const [pendingProvider, setPendingProvider] = useState<SocialProvider | null>(null);
  const [error, setError] = useState<ProviderError | null>(null);

  /** いちばん新しい手続きを止めるもの */
  const controllerRef = useRef<AbortController | null>(null);

  // この画面が閉じたあとに、Safari からの結果でログインし直さないようにする
  useEffect(() => {
    return () => {
      controllerRef.current?.abort();
    };
  }, []);

  const run = async (provider: SocialProvider, options: SafariSignInOptions): Promise<AuthErrorKey | null> => {
    try {
      const result = await config.request(provider, options);

      if (result === "canceled") {
        return null;
      }

      return "errorKey" in result ? result.errorKey : await config.onSuccess(result.user);
    } catch (caught) {
      console.warn("LINE・Apple・Google での手続きに失敗しました", provider, caught);

      return config.fallbackErrorKey;
    }
  };

  const start = async (provider: SocialProvider) => {
    controllerRef.current?.abort();

    const controller = new AbortController();

    controllerRef.current = controller;
    setError(null);
    setPendingProvider(provider);

    const errorKey = await run(provider, {
      signal: controller.signal,
      onPendingChange: (isPending) => {
        setPendingProvider(isPending ? provider : null);
      },
    });

    // 別の手続きを始めていたら、そちらの表示を変えない
    if (controller.signal.aborted) {
      return;
    }

    setError(errorKey === null ? null : { key: errorKey, provider });
    setPendingProvider(null);
  };

  const clearError = () => {
    setError(null);
  };

  return { start, pendingProvider, error, clearError };
};
