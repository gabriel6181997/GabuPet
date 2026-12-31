import accountPhoto from "@/assets/images/sample/account.png";
import { type Account, type Owner } from "@/session/session-provider";

// Supabase につなぐまでの見本データ。Apple のアカウントからは画像を、LINE からはメールアドレスを受け取れない
const sampleEmail = "gabriel@example.com";

export const sampleAccounts: Record<Account["provider"], Account> = {
  line: { provider: "line", name: "ガブリエル", photo: accountPhoto, email: null, linkedProviders: ["line"] },
  apple: { provider: "apple", name: "ガブリエル", photo: null, email: sampleEmail, linkedProviders: ["apple"] },
  google: {
    provider: "google",
    name: "ガブリエル",
    photo: accountPhoto,
    email: sampleEmail,
    linkedProviders: ["google"],
  },
  email: { provider: "email", name: "", photo: null, email: sampleEmail, linkedProviders: [] },
};

export const sampleOwner: Owner = { name: "ガブリエル", photo: accountPhoto };

/** 最後に保存した時刻。今は保存していないので、見本の値を出す */
export const sampleLastBackupTime = "08:12";
