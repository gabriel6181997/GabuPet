import { type Account } from "./session-provider";

const providerNames = { line: "LINE", apple: "Apple", google: "Google" } as const;

/** 画面に出すサービスの名前。どの言語でも同じ。メールアドレスのときは空の文字 */
export const getProviderName = (provider: Account["provider"]) => {
  return provider === "email" ? "" : providerNames[provider];
};
