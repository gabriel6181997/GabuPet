import { type User } from "@supabase/supabase-js";
import { useState } from "react";

import { supabase } from "@/supabase/client";

import { type AuthErrorKey, getAuthErrorKey } from "./auth-error";
import { authProviders } from "./auth-providers";
import { toAccount } from "./load-session";
import { refreshUser } from "./refresh-user";
import { useSession } from "./session-provider";
import { type SocialProvider } from "./types";
import { canUnlink } from "./unlink-effect";

/** isBlocked は、解除するとログインできなくなるとき。user は、どちらのときもサーバーの今の状態 */
type UnlinkResult = { user: User; isBlocked?: boolean } | { errorKey: AuthErrorKey };

const unlinkProvider = async (provider: SocialProvider): Promise<UnlinkResult> => {
  // ほかの端末で連携を変えていることがあるので、サーバーの今の状態で確かめ直す
  const { data, error } = await supabase.auth.getUser();

  if (error) {
    return { errorKey: getAuthErrorKey(error, "error.unlink") };
  }

  const identity = data.user.identities?.find((item) => {
    return item.provider === authProviders[provider];
  });

  // ほかの端末で、もう解除していたとき
  if (!identity) {
    return refreshUser("error.unlink");
  }

  if (!canUnlink(toAccount(data.user), provider)) {
    return { user: data.user, isBlocked: true };
  }

  const { error: unlinkError } = await supabase.auth.unlinkIdentity(identity);

  if (unlinkError) {
    console.warn("連携を解除できませんでした", provider, unlinkError);

    if (unlinkError.code === "single_identity_not_deletable") {
      return { user: data.user, isBlocked: true };
    }

    // 解除すると残った方法のアドレスに変わるのに、そのアドレスを別の人が使っているとき
    return {
      errorKey:
        unlinkError.code === "email_conflict_identity_not_deletable"
          ? "error.emailInUse"
          : getAuthErrorKey(unlinkError, "error.unlink"),
    };
  }

  return refreshUser("error.unlink");
};

/** アカウントの画面の「解除する」。うまくいけば null、解除できない人は blocked、失敗したら画面に出す文のキーを返す */
export const useUnlinkProvider = () => {
  const { updateAccount } = useSession();
  const [isUnlinking, setIsUnlinking] = useState(false);

  const unlink = async (provider: SocialProvider): Promise<AuthErrorKey | "blocked" | null> => {
    setIsUnlinking(true);

    const result = await unlinkProvider(provider);

    setIsUnlinking(false);

    if ("errorKey" in result) {
      return result.errorKey;
    }

    updateAccount(toAccount(result.user));

    return result.isBlocked ? "blocked" : null;
  };

  return { unlink, isUnlinking };
};
