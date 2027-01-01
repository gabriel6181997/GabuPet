import { createContext, type PropsWithChildren, use, useEffect, useState } from "react";
import { type ImageSourcePropType } from "react-native";

import { removeStoredOwner, storeNotificationsAnswer, storeOwner } from "./session-storage";

/**
 * アプリのどの部分を開けるか。
 * - signedOut：ログインしていない
 * - consent：ログイン済みで、同意した規約の版が古い
 * - onboarding：ログイン済みで、名前・ペットの登録・通知の許可のどれかが終わっていない
 * - ready：すべて終わっている
 */
export type SessionStage = "signedOut" | "consent" | "onboarding" | "ready";

export type SocialProvider = "line" | "apple" | "google";

/** ログインに使ったアカウント。名前と画像は、名前の画面に最初から入れておく */
export type Account = {
  /** Supabase の利用者の ID */
  userId: string;
  provider: SocialProvider | "email";
  /** LINE からは受け取らないので、null になる */
  email: string | null;
  /** email がない人に、登録をすすめるアドレス。連携した Google から受け取る。まだ登録されていない */
  suggestedEmail: string | null;
  /** このアカウントでログインに使える、LINE・Apple・Google */
  linkedProviders: readonly SocialProvider[];
  /** メールアドレスでログインするパスワードを決めているか */
  hasPassword: boolean;
  /** ログイン方法ごとのメールアドレス。足した順に並ぶ。provider は Supabase での名前（auth-providers.ts） */
  identities: readonly { provider: string; email: string | null }[];
  /** 名前がわからないときは空の文字 */
  name: string;
  photo: ImageSourcePropType | null;
};

/** 飼い主。名前の画面で「次へ」を押すとできる */
export type Owner = {
  name: string;
  photo: ImageSourcePropType | null;
  /** サーバーの行を最後に変えた日時。手元の画像が古いかもしれないときは null */
  updatedAt: string | null;
};

export type PendingVerification = {
  email: string;
  /** 新規登録で決めたパスワード。コードを確かめたあとに保存する。ほかのときは null */
  password: string | null;
};

/** ログインしている人の状態 */
export type Session = {
  account: Account;
  /** 名前の画面を終えるまでは null */
  owner: Owner | null;
  /** 今の版の規約に同意しているか */
  hasConsent: boolean;
  /** 通知の画面で「許可する」か「あとで」を押したか */
  hasAnsweredNotifications: boolean;
  /** 名前・ペットの登録・通知の許可のどれかが終わっていないか */
  isOnboarding: boolean;
};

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
