import AsyncStorage from "@react-native-async-storage/async-storage";
import { type User } from "@supabase/supabase-js";
import { useEffect, useEffectEvent, useRef, useState } from "react";

import { authStorageKey, supabase } from "@/supabase/client";
import { isOfflineError } from "@/supabase/request-error";

import { fetchSession, loadStoredSession } from "./load-session";
import { fetchOwner } from "./profile-api";
import { type Owner, type Session, useSession } from "./session-provider";
import { useSignIn } from "./use-sign-in";
import { useClearSession } from "./use-sign-out";

/**
 * - reading：端末に残したものを読んでいる（一瞬で終わる）
 * - loading：端末に写しがないので、サーバーから読んでいる
 * - offline・failed：読めなかった
 * - done：終わった
 */
export type RestoreStatus = "reading" | "loading" | "offline" | "failed" | "done";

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
 * アプリを開いたときに、前のログインの続きから始める。
 * supabase.auth.getSession() は、期限が切れていると通信が終わるまで待ち、つながっていないとログインなしと答える。
 * 電波がなくてもすぐ開けるように、保存した状態を先に使う。使えなくなっていたら、あとから SIGNED_OUT が届く
 */
export const useRestoreSession = () => {
  const { account, owner, saveOwner } = useSession();
  const { start } = useSignIn();
  const clearSession = useClearSession();
  const [status, setStatus] = useState<RestoreStatus>("reading");
  const [attempt, setAttempt] = useState(0);
  const hasSignedOut = useRef(false);

  const handleSignedOut = useEffectEvent(() => {
    hasSignedOut.current = true;
    clearSession();
    setStatus("done");
  });

  const handleLoaded = useEffectEvent((session: Session) => {
    start(session);
    setStatus("done");
  });

  /** ほかの端末で変えた名前と画像を反映する。読んでいる間にここで変えていたら、そちらを残す */
  const handleOwnerFetched = useEffectEvent((userId: string, stored: Owner | null, fetched: Owner) => {
    if (account?.userId === userId && owner === stored) {
      saveOwner(userId, fetched);
    }
  });

  // ログアウトのほか、パスワードの変更やアカウントの削除で、ログインが使えなくなったときにも届く
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        handleSignedOut();
      }
    });

    return () => {
      data.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    let isActive = true;

    const isCanceled = () => {
      return !isActive || hasSignedOut.current;
    };

    const restore = async () => {
      const user = await loadStoredUser();

      if (isCanceled()) {
        return;
      }

      if (user === null) {
        setStatus("done");

        return;
      }

      const stored = await loadStoredSession(user);

      if (isCanceled()) {
        return;
      }

      if (stored) {
        handleLoaded(stored);

        // 読めなくても、端末の写しで使える
        const fetched = await fetchOwner(user.id, stored.owner).catch(() => {
          return null;
        });

        if (fetched && !isCanceled()) {
          handleOwnerFetched(user.id, stored.owner, fetched);
        }

        return;
      }

      setStatus("loading");

      try {
        const session = await fetchSession(user);

        if (!isCanceled()) {
          handleLoaded(session);
        }
      } catch (error) {
        console.warn("ログインした人のデータを読み込めませんでした", error);

        if (!isCanceled()) {
          setStatus(isOfflineError(error) ? "offline" : "failed");
        }
      }
    };

    void restore();

    return () => {
      isActive = false;
    };
  }, [attempt]);

  const retry = () => {
    setStatus("loading");
    setAttempt(attempt + 1);
  };

  return { status, retry };
};
