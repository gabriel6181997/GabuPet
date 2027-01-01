import accountPhoto from "@/assets/images/sample/account.png";
import { type Account, type SocialProvider } from "@/session/session-provider";

/** まだつないでいないサービス */
export type SampleProvider = Exclude<SocialProvider, "apple">;

// LINE・Google につなぐまでの見本データ。LINE からはメールアドレスを受け取れない
const sampleEmail = "gabriel@example.com";

export const sampleAccounts: Record<SampleProvider, Account> = {
  line: {
    userId: null,
    provider: "line",
    name: "ガブリエル",
    photo: accountPhoto,
    email: null,
    linkedProviders: ["line"],
  },
  google: {
    userId: null,
    provider: "google",
    name: "ガブリエル",
    photo: accountPhoto,
    email: sampleEmail,
    linkedProviders: ["google"],
  },
};

/** 最後に保存した時刻。今は保存していないので、見本の値を出す */
export const sampleLastBackupTime = "08:12";
