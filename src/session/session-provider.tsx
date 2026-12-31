import { createContext, type PropsWithChildren, use, useState } from "react";
import { type ImageSourcePropType } from "react-native";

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
  provider: SocialProvider | "email";
  /** LINE からは受け取らないので、null になる */
  email: string | null;
  /** このアカウントでログインに使える、LINE・Apple・Google */
  linkedProviders: readonly SocialProvider[];
  /** 名前がわからないときは空の文字 */
  name: string;
  photo: ImageSourcePropType | null;
};

/** 飼い主。名前の画面で「次へ」を押すとできる */
export type Owner = {
  name: string;
  photo: ImageSourcePropType | null;
};

type SessionContextValue = {
  stage: SessionStage;
  setStage: (stage: SessionStage) => void;
  account: Account | null;
  owner: Owner | null;
  saveOwner: (owner: Owner) => void;
  /** 通知の画面で「許可する」か「あとで」を押したか */
  hasAnsweredNotifications: boolean;
  finishOnboarding: () => void;
  /** 確認コードを送ったメールアドレス */
  pendingEmail: string | null;
  setPendingEmail: (email: string) => void;
  startOnboarding: (account: Account) => void;
  resumeSession: (account: Account, owner: Owner) => void;
  updateAccount: (account: Account) => void;
  signOut: () => void;
};

const SessionContext = createContext<SessionContextValue | null>(null);

// Supabase につなぐまでの仮の状態。アプリを開き直すとログイン前に戻る
export const SessionProvider = (props: PropsWithChildren) => {
  const [stage, setStage] = useState<SessionStage>("signedOut");
  const [account, setAccount] = useState<Account | null>(null);
  const [owner, setOwner] = useState<Owner | null>(null);
  const [hasAnsweredNotifications, setHasAnsweredNotifications] = useState(false);
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);

  /** はじめての人。名前の画面から始める */
  const startOnboarding = (nextAccount: Account) => {
    setAccount(nextAccount);
    setOwner(null);
    setHasAnsweredNotifications(false);
    setPendingEmail(null);
    setStage("onboarding");
  };

  /** 登録が終わっている人。ホームから始める */
  const resumeSession = (nextAccount: Account, nextOwner: Owner) => {
    setAccount(nextAccount);
    setOwner(nextOwner);
    setHasAnsweredNotifications(true);
    setPendingEmail(null);
    setStage("ready");
  };

  const finishOnboarding = () => {
    setHasAnsweredNotifications(true);
    setStage("ready");
  };

  const signOut = () => {
    setStage("signedOut");
    setAccount(null);
    setOwner(null);
    setHasAnsweredNotifications(false);
    setPendingEmail(null);
  };

  return (
    <SessionContext
      value={{
        stage,
        setStage,
        account,
        owner,
        saveOwner: setOwner,
        hasAnsweredNotifications,
        finishOnboarding,
        pendingEmail,
        setPendingEmail,
        startOnboarding,
        resumeSession,
        updateAccount: setAccount,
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
