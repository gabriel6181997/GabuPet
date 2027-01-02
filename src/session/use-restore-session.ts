import AsyncStorage from "@react-native-async-storage/async-storage";
import { type User } from "@supabase/supabase-js";
import { useEffect, useEffectEvent, useRef, useState } from "react";

import { type Pet } from "@/pets/pet";
import { usePets } from "@/pets/pet-provider";
import { fetchPets } from "@/pets/pets-api";
import { keepPetQueries } from "@/records/record-queries";
import { authStorageKey, supabase } from "@/supabase/client";
import { isOfflineError } from "@/supabase/request-error";

import { fetchChangedAccount } from "./fetch-changed-account";
import { fetchSession, loadStoredSession, type SessionData, toAccount } from "./load-session";
import { fetchOwner } from "./profile-api";
import { useSession } from "./session-provider";
import { type Account, type Owner } from "./types";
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
  const { account, owner, saveOwner, replaceAccount, restartOnboarding } = useSession();
  const { pets, openPets } = usePets();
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

  const handleLoaded = useEffectEvent((data: SessionData) => {
    start(data);
    setStatus("done");
  });

  /** ほかの端末で変えた連携とメールアドレスを反映する */
  const handleAccountFetched = useEffectEvent((stored: Account, fetched: Account) => {
    replaceAccount(stored, fetched);
  });

  /** ほかの端末で変えた名前と画像を反映する。読んでいる間にここで変えていたら、そちらを残す */
  const handleOwnerFetched = useEffectEvent((userId: string, stored: Owner | null, fetched: Owner) => {
    if (account?.userId === userId && owner === stored) {
      saveOwner(userId, fetched);
    }
  });

  /** ほかの端末で変えたペットを反映する。読んでいる間にここで変えていたら、そちらを残す */
  const handlePetsFetched = useEffectEvent((userId: string, stored: readonly Pet[], fetched: readonly Pet[]) => {
    if (account?.userId !== userId || pets !== stored) {
      return;
    }

    openPets(userId, fetched);
    keepPetQueries(
      userId,
      fetched.map((pet) => {
        return pet.id;
      }),
    );

    // ほかの端末で、最後のペットを削除していたとき
    if (fetched.length === 0) {
      restartOnboarding();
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

    /** 端末に保存したログインの状態から作ったアカウントは、古いことがある */
    const syncAccount = async (stored: Account) => {
      const changed = await fetchChangedAccount(stored);

      if (changed && !isCanceled()) {
        handleAccountFetched(stored, changed);
      }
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

        // 読めなくても、端末の写しで使える。アカウントも待つのは、ほかの端末で退会していたときに、
        // ペットが0匹になったと見て、登録の画面を出してしまわないため
        const [fetchedOwner, fetchedPets] = await Promise.all([
          fetchOwner(user.id, stored.session.owner).catch(() => {
            return null;
          }),
          fetchPets(stored.pets).catch(() => {
            return null;
          }),
          syncAccount(stored.session.account),
        ]);

        if (isCanceled()) {
          return;
        }

        if (fetchedOwner) {
          handleOwnerFetched(user.id, stored.session.owner, fetchedOwner);
        }

        if (fetchedPets) {
          handlePetsFetched(user.id, stored.pets, fetchedPets);
        }

        return;
      }

      setStatus("loading");

      try {
        // 先にアカウントを確かめる。ほかの端末で退会していたら、同意の記録もないので、再同意の画面が出てしまう
        const changed = await fetchChangedAccount(toAccount(user));

        if (isCanceled()) {
          return;
        }

        const data = await fetchSession(user);

        if (!isCanceled()) {
          handleLoaded(changed ? { ...data, session: { ...data.session, account: changed } } : data);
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
