import { createContext, type PropsWithChildren, use, useEffect, useState } from "react";

import { removeStoredOwner, storeNotificationsAnswer, storeOwner } from "./session-storage";
import { type Account, type Owner, type PendingVerification, type Session, type SessionStage } from "./types";

type SessionContextValue = {
  stage: SessionStage;
  account: Account | null;
  owner: Owner | null;
  hasAnsweredNotifications: boolean;
  /** ログイン画面で、規約に同意するチェックを入れたか。ログインしたときに、同意したことを記録する */
  hasAgreed: boolean;
  setHasAgreed: (hasAgreed: boolean) => void;
  /** 確認コードを送った相手。コードの画面で使う */
  pendingVerification: PendingVerification | null;
  startVerification: (verification: PendingVerification) => void;
  openSession: (session: Session) => void;
  /** 変えたところだけを渡す。保存している間にログアウトしていたら、何もしない */
  saveOwner: (userId: string, values: Partial<Owner>) => void;
  /** メールアドレスや連携を変えたとき。保存している間にログアウトしていたら、何もしない */
  updateAccount: (account: Account) => void;
  /** サーバーから読み直したとき。読んでいる間にここで変えていたら、そちらを残す */
  replaceAccount: (previous: Account, next: Account) => void;
  /** 規約に同意し直したとき。登録の途中の人は、登録の続きへ戻る */
  finishConsent: () => void;
  finishOnboarding: () => void;
  /** 最後のペットを削除したとき */
  restartOnboarding: () => void;
  signOut: () => void;
};

const SessionContext = createContext<SessionContextValue | null>(null);

const emptyOwner: Owner = { name: "", photo: null, updatedAt: null };

const getStage = (session: Session | null): SessionStage => {
  if (session === null) {
    return "signedOut";
  }

  // 規約への同意は、登録の途中でも先に済ませる
  if (!session.hasConsent) {
    return "consent";
  }

  return session.isOnboarding ? "onboarding" : "ready";
};

/** ログインの段階と飼い主を持つ。ログインしているかどうかは、アプリを開いたときに useRestoreSession が端末から読む */
export const SessionProvider = (props: PropsWithChildren) => {
  const [session, setSession] = useState<Session | null>(null);
  const [hasAgreed, setHasAgreed] = useState(false);
  const [pendingVerification, setPendingVerification] = useState<PendingVerification | null>(null);
  const userId = session?.account.userId ?? null;
  const owner = session?.owner ?? null;
  const hasConsent = session?.hasConsent ?? false;

  // 次に開いたとき、電波がなくても始められるようにする
  useEffect(() => {
    if (userId !== null && owner !== null && hasConsent) {
      void storeOwner(userId, owner);
    }
  }, [userId, owner, hasConsent]);

  const openSession = (nextSession: Session) => {
    setSession(nextSession);
    setPendingVerification(null);
  };

  const updateSession = (values: Partial<Session>) => {
    setSession((current) => {
      return current && { ...current, ...values };
    });
  };

  const saveOwner = (targetUserId: string, values: Partial<Owner>) => {
    setSession((current) => {
      return current?.account.userId === targetUserId
        ? { ...current, owner: { ...emptyOwner, ...current.owner, ...values } }
        : current;
    });
  };

  const updateAccount = (account: Account) => {
    setSession((current) => {
      return current?.account.userId === account.userId ? { ...current, account } : current;
    });
  };

  const replaceAccount = (previous: Account, next: Account) => {
    setSession((current) => {
      return current?.account === previous ? { ...current, account: next } : current;
    });
  };

  const finishConsent = () => {
    updateSession({ hasConsent: true });
  };

  const finishOnboarding = () => {
    updateSession({ hasAnsweredNotifications: true, isOnboarding: false });

    if (userId !== null) {
      void storeNotificationsAnswer(userId);
    }
  };

  const restartOnboarding = () => {
    updateSession({ isOnboarding: true });
  };

  const signOut = () => {
    setSession(null);
    setHasAgreed(false);
    setPendingVerification(null);
    void removeStoredOwner();
  };

  return (
    <SessionContext
      value={{
        stage: getStage(session),
        account: session?.account ?? null,
        owner,
        hasAnsweredNotifications: session?.hasAnsweredNotifications ?? false,
        hasAgreed,
        setHasAgreed,
        pendingVerification,
        startVerification: setPendingVerification,
        openSession,
        saveOwner,
        updateAccount,
        replaceAccount,
        finishConsent,
        finishOnboarding,
        restartOnboarding,
        signOut,
      }}
    >
      {props.children}
    </SessionContext>
  );
};

export const useSession = () => {
  const session = use(SessionContext);

  if (!session) {
    throw new Error("useSession は SessionProvider の中で使ってください");
  }

  return session;
};
