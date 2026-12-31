import AsyncStorage from "@react-native-async-storage/async-storage";
import { type User } from "@supabase/supabase-js";
import { useEffect, useEffectEvent, useState } from "react";

import { authStorageKey, supabase } from "@/supabase/client";

import { useSignIn } from "./use-sign-in";
import { useClearSession } from "./use-sign-out";

/** 端末に保存したログインの状態から、だれがログインしているかを読む */
const loadStoredUser = async (): Promise<User | null> => {
  try {
    const stored = await AsyncStorage.getItem(authStorageKey);

    return stored === null ? null : ((JSON.parse(stored) as { user?: User }).user ?? null);
  } catch {
    // 読めないときは、ログインし直してもらう
    return null;
  }
};

/**
 * アプリを開いたときに、前のログインの続きから始める。終わったら true を返す。
 * supabase.auth.getSession() は、期限が切れていると通信が終わるまで待ち、つながっていないとログインなしと答える。
 * 電波がなくてもすぐ開けるように、保存した状態を先に使う。使えなくなっていたら、あとから SIGNED_OUT が届く
 */
export const useRestoreSession = () => {
  const { resumeAsRegisteredUser } = useSignIn();
  const clearSession = useClearSession();
  const [isRestored, setIsRestored] = useState(false);

  const handleSignedOut = useEffectEvent(() => {
    clearSession();
  });

  const handleLoaded = useEffectEvent((user: User | null) => {
    if (user) {
      resumeAsRegisteredUser(user);
    }

    setIsRestored(true);
  });

  useEffect(() => {
    let isActive = true;
    let hasSignedOut = false;

    // ログアウトのほか、パスワードの変更やアカウントの削除で、ログインが使えなくなったときにも届く
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        hasSignedOut = true;
        handleSignedOut();
      }
    });

    const load = async () => {
      const user = await loadStoredUser();

      if (isActive) {
        handleLoaded(hasSignedOut ? null : user);
      }
    };

    void load();

    return () => {
      isActive = false;
      data.subscription.unsubscribe();
    };
  }, []);

  return isRestored;
};
