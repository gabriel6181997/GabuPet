import { type EmailOtpType, isAuthRetryableFetchError, isAuthSessionMissingError } from "@supabase/supabase-js";
import { useRef } from "react";

import { supabase, verificationClient } from "@/supabase/client";

import { type AuthErrorKey, getAuthErrorKey } from "./auth-error";
import { useSession } from "./session-provider";
import { useSignIn } from "./use-sign-in";

type EmailAndPassword = { email: string; password: string };

type CodeParams = EmailAndPassword & {
  code: string;
  /** signup は新規登録、recovery はパスワードの再設定 */
  type: Extract<EmailOtpType, "signup" | "recovery">;
};

/** メールアドレスでのログイン。どれも、うまくいけば null、失敗したら画面に出す文のキーを返す */
export const useEmailAuth = () => {
  const { startVerification } = useSession();
  const { startAsNewUser, resumeAsRegisteredUser } = useSignIn();
  // コードは1回しか使えない。そのあとのパスワードの保存だけが失敗したときに、続きからやり直せるようにする
  const hasVerifiedCode = useRef(false);

  /** 新規登録。確認コードを送る */
  const signUp = async (values: EmailAndPassword): Promise<AuthErrorKey | null> => {
    const { error } = await supabase.auth.signUp(values);

    // 登録済みでもエラーにしない。そのアドレスが登録済みかどうかを、他人に知られないようにするため
    if (error && error.code !== "user_already_exists") {
      return getAuthErrorKey(error, "error.sendCode");
    }

    startVerification(values);

    return null;
  };

  const resendSignUpCode = async (email: string): Promise<AuthErrorKey | null> => {
    const { error } = await supabase.auth.resend({ type: "signup", email });

    return error && getAuthErrorKey(error, "error.sendCode");
  };

  /** ログイン。コードの確認が終わっていない人には、コードを送り直して needsCode を返す */
  const signIn = async (values: EmailAndPassword): Promise<AuthErrorKey | "needsCode" | null> => {
    const { data, error } = await supabase.auth.signInWithPassword(values);

    if (error?.code === "email_not_confirmed") {
      // 送ったばかりだと断られるが、前のコードが使えるので、そのまま進める
      await resendSignUpCode(values.email);
      startVerification(values);

      return "needsCode";
    }

    if (error) {
      return getAuthErrorKey(error, "error.signIn");
    }

    resumeAsRegisteredUser(data.user);

    return null;
  };

  /** パスワードの再設定。確認コードを送る。登録がないアドレスでも、エラーにはならない */
  const sendResetCode = async (email: string): Promise<AuthErrorKey | null> => {
    const { error } = await supabase.auth.resetPasswordForEmail(email);

    if (error) {
      return getAuthErrorKey(error, "error.sendCode");
    }

    startVerification({ email, password: null });

    return null;
  };

  /**
   * コードを確かめ、パスワードを保存してからログインする。
   * 新規登録でも保存する。前に同じアドレスで登録しかけた人がいると、そのときのパスワードが残っているため
   */
  const confirmCode = async (params: CodeParams): Promise<AuthErrorKey | null> => {
    if (!hasVerifiedCode.current) {
      const { error } = await verificationClient.auth.verifyOtp({
        email: params.email,
        token: params.code,
        type: params.type,
      });

      if (error) {
        return getAuthErrorKey(error, "error.signIn");
      }

      hasVerifiedCode.current = true;
    }

    const { error: passwordError } = await verificationClient.auth.updateUser({ password: params.password });

    // 通信できなかっただけなら、確認の済んだ状態のまま、もう一度押してもらう
    if (passwordError && isAuthRetryableFetchError(passwordError)) {
      return getAuthErrorKey(passwordError, "error.save");
    }

    const { data: verified } = await verificationClient.auth.getSession();

    // 時間がたつなどして、確認の済んだ状態が使えなくなったとき。使ったコードはもう使えないので、新しいコードからやり直す
    if (!verified.session || (passwordError && isAuthSessionMissingError(passwordError))) {
      hasVerifiedCode.current = false;

      return "error.code";
    }

    // 今と同じパスワードなら、保存できているのと同じ
    if (passwordError && passwordError.code !== "same_password") {
      return getAuthErrorKey(passwordError, "error.save");
    }

    const { data, error } = await supabase.auth.setSession(verified.session);

    if (error || !data.user) {
      return error ? getAuthErrorKey(error, "error.signIn") : "error.signIn";
    }

    if (params.type === "signup") {
      startAsNewUser(data.user);
    } else {
      resumeAsRegisteredUser(data.user);
    }

    return null;
  };

  return { signUp, resendSignUpCode, signIn, sendResetCode, confirmCode };
};
