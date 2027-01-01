import { type AuthError, isAuthRetryableFetchError } from "@supabase/supabase-js";

/** ログインや確認コードに失敗したときの文。翻訳ファイルのキーで持つ */
export type AuthErrorKey =
  | "auth.passwordRule"
  | "error.code"
  | "error.emailInUse"
  | "error.invalidCredentials"
  | "error.link"
  | "error.linkInUse"
  | "error.offline"
  | "error.save"
  | "error.sendCode"
  | "error.signIn"
  | "error.tooMany"
  | "error.unlink";

/** Supabase のエラーを、画面に出す文にする。原因がわからないときは fallback を使う */
export const getAuthErrorKey = (error: AuthError, fallback: AuthErrorKey): AuthErrorKey => {
  // サーバーに届かなかったとき。サーバーの不調（502 など）も同じ種類のエラーになるが、status で分けられる
  if (isAuthRetryableFetchError(error) && !error.status) {
    return "error.offline";
  }

  // 回数の上限は、メールの送信やログインなどの種類ごとにコードが分かれている
  if (error.status === 429) {
    return "error.tooMany";
  }

  switch (error.code) {
    case "invalid_credentials":
      return "error.invalidCredentials";
    case "otp_expired":
      return "error.code";
    case "weak_password":
      return "auth.passwordRule";
    default:
      return fallback;
  }
};
