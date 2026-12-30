import accountPhoto from "@/assets/images/sample/account.png";
import { type Account, type Owner } from "@/session/session-provider";

// Supabase につなぐまでの見本データ。Apple のアカウントからは、画像を受け取れない
export const sampleAccounts: Record<Account["provider"], Account> = {
  line: { provider: "line", name: "ガブリエル", photo: accountPhoto },
  apple: { provider: "apple", name: "ガブリエル", photo: null },
  google: { provider: "google", name: "ガブリエル", photo: accountPhoto },
  email: { provider: "email", name: "", photo: null },
};

export const sampleOwner: Owner = { name: "ガブリエル", photo: accountPhoto };

export const sampleEmail = "gabriel@example.com";
