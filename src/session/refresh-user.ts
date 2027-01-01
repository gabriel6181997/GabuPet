import { supabase } from "@/supabase/client";

import { type AuthErrorKey, getAuthErrorKey } from "./auth-error";
import { type SocialSignInResult } from "./browser-sign-in";

/** 連携を変えたあとの利用者を読み直す。端末に保存したログインの状態も、新しくなる */
export const refreshUser = async (fallbackErrorKey: AuthErrorKey): Promise<Exclude<SocialSignInResult, "canceled">> => {
  const { data, error } = await supabase.auth.refreshSession();

  if (error) {
    return { errorKey: getAuthErrorKey(error, fallbackErrorKey) };
  }

  return data.user ? { user: data.user } : { errorKey: fallbackErrorKey };
};
