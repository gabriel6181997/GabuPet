import { signInWithApple } from "./apple-sign-in";
import { signInWithBrowser } from "./browser-sign-in";
import { useProviderFlow } from "./use-provider-flow";
import { useSignIn } from "./use-sign-in";

/** ログイン画面の、LINE・Apple・Google のボタン */
export const useSocialSignIn = () => {
  const { startSession } = useSignIn();
  const { start, pendingProvider, error } = useProviderFlow({
    request: (provider, options) => {
      return provider === "apple" ? signInWithApple() : signInWithBrowser(provider, options);
    },
    onSuccess: startSession,
    fallbackErrorKey: "error.signIn",
  });

  return { signIn: start, pendingProvider, errorKey: error?.key ?? null };
};
