import { linkApple } from "./apple-sign-in";
import { linkWithBrowser } from "./link-provider";
import { toAccount } from "./load-session";
import { useSession } from "./session-provider";
import { useProviderFlow } from "./use-provider-flow";

/** アカウントの画面の「連携する」。ログインしているアカウントに、LINE・Apple・Google を足す */
export const useLinkProvider = () => {
  const { updateAccount } = useSession();
  const { start, pendingProvider, error, clearError } = useProviderFlow({
    request: (provider, options) => {
      return provider === "apple" ? linkApple() : linkWithBrowser(provider, options);
    },
    onSuccess: (user) => {
      updateAccount(toAccount(user));

      return Promise.resolve(null);
    },
    fallbackErrorKey: "error.link",
  });

  return { link: start, pendingProvider, error, clearError };
};
