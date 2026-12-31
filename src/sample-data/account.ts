import accountPhoto from "@/assets/images/sample/account.png";
import { type Account, type SocialProvider } from "@/session/session-provider";

// LINE・Apple・Google につなぐまでの見本データ。Apple のアカウントからは画像を、LINE からはメールアドレスを受け取れない
const sampleEmail = "gabriel@example.com";

export const sampleAccounts: Record<SocialProvider, Account> = {
  line: {
    userId: null,
    provider: "line",
    name: "ガブリエル",
    photo: accountPhoto,
    email: null,
    linkedProviders: ["line"],
  },
  apple: {
    userId: null,
    provider: "apple",
    name: "ガブリエル",
    photo: null,
    email: sampleEmail,
    linkedProviders: ["apple"],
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
