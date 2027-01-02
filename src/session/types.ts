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
